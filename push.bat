@echo off
set "PATH=%LOCALAPPDATA%\MinGit\cmd;%PATH%"
echo Pushing to GitHub (https://github.com/masrufOfficial/humayonkabir.git)...
git push -u origin main
pause
