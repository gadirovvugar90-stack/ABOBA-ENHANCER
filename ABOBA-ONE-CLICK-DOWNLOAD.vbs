Option Explicit
Dim shell, fso, scriptPath, command
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
scriptPath = fso.BuildPath(fso.GetParentFolderName(WScript.ScriptFullName), "ABOBA-DOWNLOAD-INSTALL.ps1")
If Not fso.FileExists(scriptPath) Then
  MsgBox "ABOBA-DOWNLOAD-INSTALL.ps1 is missing. Keep both files in the same folder.", 16, "ABOBA ENHANCER"
  WScript.Quit 1
End If
command = "powershell.exe -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File " & Chr(34) & scriptPath & Chr(34)
shell.Run command, 0, False
