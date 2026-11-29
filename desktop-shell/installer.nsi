; Alike Arts installer (per-user, no administrator rights needed)
Unicode true
!include "MUI2.nsh"
!define APP "Alike Arts"
!define VER "1.6.0"
!define EXE "Alike Arts.exe"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\AlikeArts"
Name "${APP}"
OutFile "dist/Alike Arts Setup ${VER}.exe"
InstallDir "$LOCALAPPDATA\Programs\Alike Arts"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
BrandingText "Alike Arts ${VER} by Alike"
VIProductVersion "${VER}.0"
VIAddVersionKey "ProductName" "${APP}"
VIAddVersionKey "CompanyName" "Alike"
VIAddVersionKey "FileDescription" "${APP} Setup"
VIAddVersionKey "FileVersion" "${VER}"
VIAddVersionKey "ProductVersion" "${VER}"
VIAddVersionKey "LegalCopyright" "Copyright (c) 2026 Alike"
!define MUI_ICON "build/icon.ico"
!define MUI_UNICON "build/icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TEXT "Setup will install ${APP} ${VER} for your Windows account.$\r$\n$\r$\nIt adds a Start menu and desktop shortcut and lets you open .alike projects by double-clicking them. Pictures get an Open with Alike Arts choice in their right-click menu. Administrator rights are not needed.$\r$\n$\r$\nClick Install to continue."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Start ${APP}"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

!macro CheckRunning
  IfFileExists "$INSTDIR\${EXE}" 0 notrunning
    ClearErrors
    FileOpen $0 "$INSTDIR\${EXE}" a
    IfErrors 0 closeit
      MessageBox MB_OK|MB_ICONEXCLAMATION "${APP} is open. Close it, then run this again."
      Abort
    closeit:
    FileClose $0
  notrunning:
!macroend

Section "Install"
  !insertmacro CheckRunning
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  SetOutPath "$INSTDIR"
  File /r "dist/win-unpacked/*.*"
  WriteUninstaller "$INSTDIR\Uninstall ${APP}.exe"
  CreateShortcut "$SMPROGRAMS\${APP}.lnk" "$INSTDIR\${EXE}"
  CreateShortcut "$DESKTOP\${APP}.lnk" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "Software\Classes\.alike" "" "AlikeArts.Project"
  WriteRegStr HKCU "Software\Classes\AlikeArts.Project" "" "Alike Arts project"
  WriteRegStr HKCU "Software\Classes\AlikeArts.Project\DefaultIcon" "" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "Software\Classes\AlikeArts.Project\shell\open\command" "" '"$INSTDIR\${EXE}" "%1"'
  WriteRegStr HKCU "Software\Classes\AlikeArts.Image" "" "Picture"
  WriteRegStr HKCU "Software\Classes\AlikeArts.Image\DefaultIcon" "" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "Software\Classes\AlikeArts.Image\shell\open\command" "" '"$INSTDIR\${EXE}" "%1"'
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\shell\open\command" "" '"$INSTDIR\${EXE}" "%1"'
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}" "FriendlyAppName" "${APP}"
  WriteRegStr HKCU "Software\Classes\.png\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".png" ""
  WriteRegStr HKCU "Software\Classes\.jpg\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".jpg" ""
  WriteRegStr HKCU "Software\Classes\.jpeg\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".jpeg" ""
  WriteRegStr HKCU "Software\Classes\.webp\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".webp" ""
  WriteRegStr HKCU "Software\Classes\.avif\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".avif" ""
  WriteRegStr HKCU "Software\Classes\.gif\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".gif" ""
  WriteRegStr HKCU "Software\Classes\.bmp\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".bmp" ""
  WriteRegStr HKCU "Software\Classes\.tif\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".tif" ""
  WriteRegStr HKCU "Software\Classes\.tiff\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".tiff" ""
  WriteRegStr HKCU "Software\Classes\.tga\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".tga" ""
  WriteRegStr HKCU "Software\Classes\.ico\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".ico" ""
  WriteRegStr HKCU "Software\Classes\.psd\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".psd" ""
  WriteRegStr HKCU "Software\Classes\.ora\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".ora" ""
  WriteRegStr HKCU "Software\Classes\.kra\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".kra" ""
  WriteRegStr HKCU "Software\Classes\.svg\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".svg" ""
  WriteRegStr HKCU "Software\Classes\.qoi\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".qoi" ""
  WriteRegStr HKCU "Software\Classes\.ppm\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".ppm" ""
  WriteRegStr HKCU "Software\Classes\.pgm\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".pgm" ""
  WriteRegStr HKCU "Software\Classes\.pbm\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".pbm" ""
  WriteRegStr HKCU "Software\Classes\.pam\OpenWithProgids" "AlikeArts.Image" ""
  WriteRegStr HKCU "Software\Classes\Applications\${EXE}\SupportedTypes" ".pam" ""
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "Alike"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall ${APP}.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
  WriteRegDWORD HKCU "${UNKEY}" "EstimatedSize" 342768
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
SectionEnd

Section "Uninstall"
  !insertmacro CheckRunning
  Delete "$SMPROGRAMS\${APP}.lnk"
  Delete "$DESKTOP\${APP}.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Classes\AlikeArts.Project"
  DeleteRegKey HKCU "Software\Classes\.alike"
  DeleteRegKey HKCU "Software\Classes\AlikeArts.Image"
  DeleteRegKey HKCU "Software\Classes\Applications\${EXE}"
  DeleteRegValue HKCU "Software\Classes\.png\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.jpg\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.jpeg\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.webp\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.avif\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.gif\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.bmp\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.tif\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.tiff\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.tga\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.ico\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.psd\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.ora\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.kra\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.svg\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.qoi\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.ppm\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.pgm\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.pbm\OpenWithProgids" "AlikeArts.Image"
  DeleteRegValue HKCU "Software\Classes\.pam\OpenWithProgids" "AlikeArts.Image"
  DeleteRegKey HKCU "${UNKEY}"
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
SectionEnd
