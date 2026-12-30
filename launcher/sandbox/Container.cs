// The AppContainer profile, the folder permissions and the sandboxed process.
// Nothing here has an unsandboxed path: any failure throws before the program starts.
using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Security.AccessControl;
using System.Security.Principal;
using System.Text;
using System.Threading;

internal static class Container
{
    private const string Name = "scodes.runner";
    private static readonly SecurityIdentifier AllApplicationPackages = new SecurityIdentifier("S-1-15-2-1");

    public static string Run(Options options)
    {
        Mutex setup = Lock();
        string work = Existing(options.Work);
        IntPtr sid = Profile();
        var identity = new SecurityIdentifier(sid);
        Allow(work, identity, FileSystemRights.Modify);
        foreach (string folder in options.Read) Allow(Existing(folder), identity, FileSystemRights.ReadAndExecute);
        // The AppContainer's own temp folder: GCC writes there, and Windows does not create it.
        Directory.CreateDirectory(Path.Combine(work, "Packages", Name, "AC", "Temp"));
        return Start(options, work, sid, setup);
    }

    /// <summary>
    /// For each folder, "1" if it holds our own entry and "0" if not. With revoke, that entry is removed
    /// first. Only ever our own SID's entries, and a folder without one is not written to.
    /// </summary>
    public static string Permissions(IList<string> folders, bool revoke)
    {
        IntPtr sid;
        Marshal.ThrowExceptionForHR(Win32.DeriveAppContainerSidFromAppContainerName(Name, out sid));
        var identity = new SecurityIdentifier(sid);
        var held = new StringBuilder();
        var failed = new StringBuilder();
        var removed = new List<DirectoryInfo>();
        // Only removing takes the lock: looking must not wait behind a run that is setting up.
        Mutex setup = revoke ? Lock() : null;
        try
        {
            foreach (string folder in folders)
            {
                // One folder that cannot be read or changed must not keep the entry on the others.
                bool ours = false;
                try
                {
                    var info = new DirectoryInfo(Path.GetFullPath(folder));
                    ours = info.Exists && Holds(info, identity, false);
                    if (ours && revoke)
                    {
                        DirectorySecurity security = info.GetAccessControl(AccessControlSections.Access);
                        security.PurgeAccessRules(identity);
                        // Windows takes the inherited copies below the folder away with it.
                        info.SetAccessControl(security);
                        removed.Add(info);
                        ours = false;
                    }
                }
                catch (Exception error)
                {
                    if (revoke) failed.Append(folder + ": " + error.Message + " ");
                }
                held.Append(ours ? '1' : '0');
            }
            // Checked only once every folder is changed: removing one folder's entry can take away the copy another inherits.
            foreach (DirectoryInfo info in removed)
            {
                try
                {
                    if (Holds(info, identity, true)) failed.Append(info.FullName + ": the permission is still there ");
                }
                catch (Exception error)
                {
                    failed.Append(info.FullName + ": " + error.Message + " ");
                }
            }
        }
        finally
        {
            if (setup != null) setup.ReleaseMutex();
        }
        if (failed.Length > 0) throw new IOException(failed.ToString());
        return held.ToString();
    }

    private static bool Holds(DirectoryInfo info, SecurityIdentifier identity, bool inherited)
    {
        DirectorySecurity security = info.GetAccessControl(AccessControlSections.Access);
        foreach (FileSystemAccessRule rule in security.GetAccessRules(true, inherited, typeof(SecurityIdentifier)))
        {
            if (rule.IdentityReference.Equals(identity)) return true;
        }
        return false;
    }

    // One helper changes permissions at a time: Windows fails some calls when several do it at once. A
    // sandboxed program cannot open this lock, and Windows frees it if the helper that holds it ends.
    private static Mutex Lock()
    {
        var setup = new Mutex(false, Name + ".setup");
        try
        {
            setup.WaitOne();
        }
        catch (AbandonedMutexException)
        {
            // Its holder ended. The lock is ours now, and each step is checked again.
        }
        return setup;
    }

    private static string Existing(string folder)
    {
        string full = Path.GetFullPath(folder);
        if (!Directory.Exists(full)) throw new DirectoryNotFoundException("no such folder: " + full);
        return full;
    }

    private static IntPtr Profile()
    {
        IntPtr sid;
        int result = Win32.CreateAppContainerProfile(Name, Name, "S.Code.S learner programs", IntPtr.Zero, 0, out sid);
        if (result == Win32.AlreadyExists) result = Win32.DeriveAppContainerSidFromAppContainerName(Name, out sid);
        Marshal.ThrowExceptionForHR(result);
        return sid;
    }

    private static void Allow(string folder, SecurityIdentifier identity, FileSystemRights rights)
    {
        var info = new DirectoryInfo(folder);
        DirectorySecurity security = info.GetAccessControl(AccessControlSections.Access);
        // shortcut: only the folder's own entry is checked; a file below that blocks inheritance fails at run time.
        foreach (FileSystemAccessRule rule in security.GetAccessRules(true, true, typeof(SecurityIdentifier)))
        {
            bool ours = rule.IdentityReference.Equals(identity) || rule.IdentityReference.Equals(AllApplicationPackages);
            if (ours && rule.AccessControlType == AccessControlType.Allow
                && (rule.PropagationFlags & PropagationFlags.InheritOnly) == 0
                && (rule.FileSystemRights & rights) == rights) return;
        }
        security.AddAccessRule(new FileSystemAccessRule(identity, rights,
            InheritanceFlags.ContainerInherit | InheritanceFlags.ObjectInherit, PropagationFlags.None,
            AccessControlType.Allow));
        info.SetAccessControl(security);
    }

    private static string Start(Options options, string work, IntPtr sid, Mutex setup)
    {
        IntPtr job = CreateJob(options);
        IntPtr[] standard = InheritedStandardHandles();

        var capabilities = new Win32.SecurityCapabilities { AppContainerSid = sid };
        var startup = new Win32.StartupInfoEx();
        startup.startup.cb = Marshal.SizeOf(typeof(Win32.StartupInfoEx));
        startup.startup.flags = Win32.StartfUseStdHandles;
        startup.startup.stdInput = standard[0];
        startup.startup.stdOutput = standard[1];
        startup.startup.stdError = standard[2];
        startup.attributes = Attributes(capabilities, new HashSet<IntPtr>(standard), job);

        var commandLine = new StringBuilder();
        foreach (string argument in options.Command)
        {
            if (commandLine.Length > 0) commandLine.Append(' ');
            Quote(commandLine, argument);
        }

        Win32.ProcessInformation process;
        uint flags = Win32.ExtendedStartupInfoPresent | Win32.CreateUnicodeEnvironment | Win32.CreateNoWindow;
        Win32.Check(Win32.CreateProcessW(options.Command[0], commandLine, IntPtr.Zero, IntPtr.Zero, true, flags,
            Environment(work, options.Tools), work, ref startup, out process), "cannot start the program");
        setup.ReleaseMutex();

        uint waited = Win32.WaitForSingleObject(process.process, (uint)options.TimeoutMs);
        if (waited == Win32.WaitTimeout)
        {
            Win32.Check(Win32.TerminateJobObject(job, 1), "cannot end the program");
            Win32.WaitForSingleObject(process.process, uint.MaxValue);
            return "timeout";
        }
        Win32.Check(waited == Win32.WaitObject0, "wait");
        uint code;
        Win32.Check(Win32.GetExitCodeProcess(process.process, out code), "exit code");
        return "exit " + code;
    }

    // Windows rules: backslashes are doubled only before a quote, and a quote is escaped.
    private static void Quote(StringBuilder line, string argument)
    {
        line.Append('"');
        int backslashes = 0;
        foreach (char letter in argument)
        {
            if (letter == '"') line.Append('\\', backslashes + 1);
            backslashes = letter == '\\' ? backslashes + 1 : 0;
            line.Append(letter);
        }
        line.Append('\\', backslashes).Append('"');
    }

    // The job is closed when the helper ends, however it ends, and that ends everything in it.
    private static IntPtr CreateJob(Options options)
    {
        IntPtr job = Win32.CreateJobObjectW(IntPtr.Zero, null);
        Win32.Check(job != IntPtr.Zero, "cannot create the job");
        var limits = new Win32.ExtendedLimits();
        limits.basic.limitFlags = Win32.JobKillOnClose | Win32.JobActiveProcess | Win32.JobMemory
            | Win32.JobDieOnUnhandledException;
        limits.basic.activeProcessLimit = (uint)options.Processes;
        limits.jobMemory = (UIntPtr)((ulong)options.MemoryMb * 1024 * 1024);
        SetJob(job, Win32.JobExtendedLimitInformation, limits);
        SetJob(job, Win32.JobBasicUiRestrictions, Win32.AllUiRestrictions);
        return job;
    }

    private static void SetJob<T>(IntPtr job, int infoClass, T value)
    {
        int size = Marshal.SizeOf(typeof(T));
        IntPtr memory = Marshal.AllocHGlobal(size);
        Marshal.StructureToPtr(value, memory, false);
        Win32.Check(Win32.SetInformationJobObject(job, infoClass, memory, size), "cannot limit the job");
        Marshal.FreeHGlobal(memory);
    }

    private static IntPtr[] InheritedStandardHandles()
    {
        var handles = new IntPtr[3];
        for (int i = 0; i < 3; i++)
        {
            handles[i] = Win32.GetStdHandle(-10 - i);
            Win32.Check(Win32.SetHandleInformation(handles[i], Win32.HandleFlagInherit, Win32.HandleFlagInherit),
                "standard handle");
        }
        return handles;
    }

    // Memory here lives until the helper exits.
    private static IntPtr Attributes(Win32.SecurityCapabilities capabilities, ICollection<IntPtr> handles, IntPtr job)
    {
        IntPtr size = IntPtr.Zero;
        Win32.InitializeProcThreadAttributeList(IntPtr.Zero, 3, 0, ref size);
        IntPtr list = Marshal.AllocHGlobal(size);
        Win32.Check(Win32.InitializeProcThreadAttributeList(list, 3, 0, ref size), "attribute list");

        IntPtr security = Marshal.AllocHGlobal(Marshal.SizeOf(typeof(Win32.SecurityCapabilities)));
        Marshal.StructureToPtr(capabilities, security, false);
        Set(list, Win32.SecurityCapabilitiesAttribute, security, Marshal.SizeOf(typeof(Win32.SecurityCapabilities)));

        var inherited = new IntPtr[handles.Count];
        handles.CopyTo(inherited, 0);
        Set(list, Win32.HandleList, Pointers(inherited), IntPtr.Size * inherited.Length);
        Set(list, Win32.JobList, Pointers(job), IntPtr.Size);
        return list;
    }

    private static void Set(IntPtr list, IntPtr attribute, IntPtr value, int size)
    {
        Win32.Check(Win32.UpdateProcThreadAttribute(list, 0, attribute, value, (IntPtr)size, IntPtr.Zero, IntPtr.Zero),
            "attribute " + attribute);
    }

    private static IntPtr Pointers(params IntPtr[] values)
    {
        IntPtr memory = Marshal.AllocHGlobal(IntPtr.Size * values.Length);
        Marshal.Copy(values, 0, memory, values.Length);
        return memory;
    }

    // Only these variables, sorted by name as Windows expects.
    private static IntPtr Environment(string work, List<string> tools)
    {
        string windows = System.Environment.GetEnvironmentVariable("SystemRoot");
        string path = System.Environment.SystemDirectory;
        foreach (string tool in tools) path += ";" + tool;
        string[] block =
        {
            "LOCALAPPDATA=" + work,
            "PATH=" + path,
            "SystemDrive=" + System.Environment.GetEnvironmentVariable("SystemDrive"),
            "SystemRoot=" + windows,
            "TEMP=" + work,
            "TMP=" + work,
        };
        return Marshal.StringToHGlobalUni(string.Join("\0", block) + "\0\0");
    }
}
