import type { InitSqlJsStatic } from "sql.js";
import { createSql } from "../adapters/sql";
import { serve } from "./serve";

declare const BASE: string;
declare function importScripts(url: string): void;
declare const initSqlJs: InitSqlJsStatic;

serve(async () => {
  importScripts(`${BASE}sql/sql-wasm.js`);
  return createSql(await initSqlJs({ locateFile: (file) => `${BASE}sql/${file}` }));
});
