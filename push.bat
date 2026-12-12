@echo off
cd /d "%~dp0"

echo [1/3] Preparing Git branch and committing all files...
git checkout -B main
git add -A
git status -s
git commit -m "chore: initial spec, AI handoff playbook, and MV3 extension scaffold"

where gh >nul 2>nul
if %ERRORLEVEL% EQU 0 (
  echo [2/3] GitHub CLI detected! Trying automatic repo creation...
  gh repo create too-term-boon --public --source=. --remote=origin --push
  if %ERRORLEVEL% EQU 0 (
    echo.
    echo ====================================================
    echo   SUCCESS! Repo too-term-boon is live on GitHub!
    echo ====================================================
    pause
    exit /b 0
  )
)

echo.
echo ============================================================
echo   1. Browser is opening GitHub with "too-term-boon" pre-filled.
echo      Click the green "Create repository" button on that page!
echo      (Leave README / .gitignore unchecked so the repo is empty)
echo ============================================================
start "" "https://github.com/new?name=too-term-boon&visibility=public"

echo.
set /p GH_USER="  2. Type ONLY your GitHub username here and press Enter: "

git remote remove origin >nul 2>nul
git remote add origin https://github.com/%GH_USER%/too-term-boon.git

echo.
echo [3/3] Pushing files to https://github.com/%GH_USER%/too-term-boon.git ...
git push -u origin main

echo.
echo ============================================================
echo   Check above: if push succeeded, open:
echo   https://github.com/%GH_USER%/too-term-boon
echo ============================================================
pause
