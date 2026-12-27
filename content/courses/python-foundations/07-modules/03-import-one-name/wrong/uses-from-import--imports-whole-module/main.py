import datetime

year = int(input())
month = int(input())
day = int(input())
chosen = datetime.date(year, month, day)
print(chosen.year)
print(chosen.strftime("%A"))
