@echo off
if "%~1"=="" (
    set /p skill="Enter skill name to install (e.g. personal-finance): "
) else (
    set skill=%~1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-skill.ps1" -SkillName "%skill%"
pause
