from datetime import date

year = int(input())
month = int(input())
day = int(input())
chosen = date(year, month, day)
print(chosen.year)
print(chosen.strftime("%A"))
