@echo off
rem ============================================================================
rem  DongBo_KetThuc.cmd - Dong bo cuoi phien lam viec (Windows)
rem  Thu tu: kiem tra -> git add -> commit -> pull (rebase) -> push nhanh hien tai
rem  Dat file nay o goc repo IrsWorkflows, double-click de chay.
rem ============================================================================
setlocal EnableExtensions EnableDelayedExpansion
chcp 65001 >nul
title Đồng bộ kết thúc phiên - IrsWorkflows
cd /d "%~dp0"

echo ============================================================
echo   ĐỒNG BỘ KẾT THÚC PHIÊN - IrsWorkflows
echo ============================================================
echo.

rem ---- 1. Kiem tra moi truong ------------------------------------------------
where git >nul 2>&1
if errorlevel 1 (
  echo [LỖI] Không tìm thấy Git. Cài Git for Windows: https://git-scm.com/download/win
  goto :fail
)
git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 (
  echo [LỖI] Thư mục "%CD%" không phải repo Git.
  goto :fail
)
if exist ".git\rebase-merge" goto :busy
if exist ".git\rebase-apply" goto :busy
if exist ".git\MERGE_HEAD" goto :busy

for /f "delims=" %%B in ('git rev-parse --abbrev-ref HEAD') do set "BRANCH=%%B"
if /i "%BRANCH%"=="HEAD" (
  echo [LỖI] Đang ở trạng thái detached HEAD, không xác định được nhánh để đẩy.
  goto :fail
)
echo Nhánh hiện tại : %BRANCH%
echo Thư mục        : %CD%
echo.

rem ---- 2. Gom thay doi -------------------------------------------------------
git add -A
if errorlevel 1 goto :fail

git diff --cached --quiet
if not errorlevel 1 (
  echo Không có thay đổi mới cần commit.
  goto :sync
)

echo Các file sẽ được commit:
git diff --cached --name-status
echo.

rem Nhac quy tac README "Cap nhat sau nay": sua file .html ma chua tang CACHE_VERSION
set "HTML_CHANGED="
set "SW_CHANGED="
for /f "delims=" %%F in ('git diff --cached --name-only') do (
  set "F=%%F"
  if /i "!F:~-5!"==".html" set "HTML_CHANGED=1"
  if /i "!F!"=="sw.js" set "SW_CHANGED=1"
)
if defined HTML_CHANGED if not defined SW_CHANGED (
  echo [CẢNH BÁO] Có file .html thay đổi nhưng sw.js chưa sửa.
  echo            Theo README, cần tăng CACHE_VERSION trong sw.js để người dùng nhận bản mới.
  choice /c CK /n /m "  Vẫn tiếp tục commit? [C]ó / [K]hông: "
  if errorlevel 2 (
    git reset -q
    echo Đã hủy, các thay đổi vẫn còn nguyên trong thư mục làm việc.
    goto :fail
  )
  echo.
)

rem ---- 3. Commit -------------------------------------------------------------
for /f "delims=" %%T in ('powershell -NoProfile -Command "Get-Date -Format 'yyyy-MM-dd HH:mm'"') do set "NOW=%%T"
set "DEFAULT_MSG=Cập nhật cuối phiên %NOW%"
set "MSG="
set /p "MSG=Nội dung commit (Enter = "%DEFAULT_MSG%"): "
if not defined MSG set "MSG=%DEFAULT_MSG%"

rem Ghi message ra file UTF-8 roi commit -F de giu nguyen dau tieng Viet
set "MSGFILE=%TEMP%\irs_commit_msg_%RANDOM%.txt"
> "%MSGFILE%" echo(!MSG!
git -c i18n.commitEncoding=utf-8 commit -q -F "%MSGFILE%"
set "RC=%ERRORLEVEL%"
del /q "%MSGFILE%" >nul 2>&1
if not "%RC%"=="0" (
  echo [LỖI] Commit thất bại.
  goto :fail
)
echo Đã commit:
git log -1 --oneline
echo.

:sync
rem ---- 4. Lay ban moi tu remote ----------------------------------------------
git remote get-url origin >nul 2>&1
if errorlevel 1 (
  echo [LỖI] Repo chưa có remote "origin".
  goto :fail
)
echo Đang tải bản mới nhất của nhánh %BRANCH% từ origin...
git ls-remote --exit-code --heads origin "%BRANCH%" >nul 2>&1
if errorlevel 1 (
  echo Nhánh chưa có trên origin - sẽ tạo mới khi đẩy.
) else (
  git pull --rebase origin "%BRANCH%"
  if errorlevel 1 (
    echo.
    echo [XUNG ĐỘT] Pull bị dừng do xung đột. Cách xử lý:
    echo   1. Mở các file báo conflict, sửa xong chạy: git add ^<file^>
    echo   2. Chạy: git rebase --continue
    echo   3. Chạy lại DongBo_KetThuc.cmd
    echo   Muốn quay về trạng thái trước khi pull: git rebase --abort
    goto :fail
  )
)
echo.

rem ---- 5. Push, thu lai toi da 4 lan --------------------------------------
set /a TRY=0
:push
set /a TRY+=1
echo Đang đẩy lên origin/%BRANCH% (lần %TRY%)...
git push -u origin "%BRANCH%"
if not errorlevel 1 goto :done
if %TRY% GEQ 4 (
  echo [LỖI] Đẩy thất bại sau 4 lần. Kiểm tra mạng / quyền truy cập GitHub.
  goto :fail
)
set /a WAIT=TRY*2
echo Thử lại sau %WAIT% giây...
timeout /t %WAIT% /nobreak >nul
goto :push

:done
echo.
echo ============================================================
echo   HOÀN TẤT - local và origin/%BRANCH% đã khớp.
echo ============================================================
git status -sb
echo.
pause
endlocal & exit /b 0

:busy
echo [LỖI] Repo đang dở một thao tác rebase/merge. Xử lý xong
echo       (git rebase --continue / --abort hoặc git merge --abort) rồi chạy lại.

:fail
echo.
pause
endlocal & exit /b 1
