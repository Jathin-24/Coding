@echo off
:: TUT Shell Integration (Fast)
doskey cd=cd $* ^& if exist .tutorial.json (tut check)
doskey cd..=cd .. ^& if exist .tutorial.json (tut check)

:: Shortcuts
doskey tg=tut go
doskey ti=tut info
doskey tl=tut list
doskey ta=tut add
doskey ts=tut shell

echo 🚀 TUT Shell Integration Active (tg, ti, tl, ta)
echo    Type "tut shell --uninstall" to remove this integration.