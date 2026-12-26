# Local entry only. No arguments, clipboard reads, console echoes or network requests.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
$root=Split-Path -Parent $PSScriptRoot
$path=Join-Path $root '.env.local'
$form=New-Object System.Windows.Forms.Form
$form.Text='Keep One | Local Gemini setup'
$form.StartPosition='CenterScreen'
$form.FormBorderStyle='FixedDialog'
$form.ClientSize=New-Object System.Drawing.Size(530,302)
$form.MaximizeBox=$false
$form.Font=New-Object System.Drawing.Font('Segoe UI',10)
$form.AutoScaleMode='Dpi'
function Add-SetupControl([string] $type,[string] $caption,$x,$y,$width,$height){
  $control=New-Object "System.Windows.Forms.$type"
  $control.Text=$caption
  $control.SetBounds($x,$y,$width,$height)
  $form.Controls.Add($control)
  return $control
}
$label=Add-SetupControl Label 'Set up Gemini for Keep One' 22 18 486 34
$label.Font=New-Object System.Drawing.Font('Segoe UI',15,[System.Drawing.FontStyle]::Bold)
$link=Add-SetupControl LinkLabel 'Get a free-tier key from Google AI Studio' 23 58 480 26
$link.Add_LinkClicked({Start-Process 'https://aistudio.google.com/apikey'})
[void](Add-SetupControl Label 'Paste your Gemini API key below. Keep it out of chat.' 23 94 484 25)
$entry=Add-SetupControl TextBox '' 24 122 482 31
$entry.UseSystemPasswordChar=$true
$entry.MaxLength=512
[void](Add-SetupControl Label 'Saves only to .env.local in this project. Use a free-tier project for the sample plan and chat tests. No billing changes will be made.' 23 161 485 53)
$status=Add-SetupControl Label '' 23 212 485 27
$status.ForeColor=[System.Drawing.Color]::DarkRed
$cancel=Add-SetupControl Button 'Cancel' 269 249 100 34
$cancel.DialogResult='Cancel'
$save=Add-SetupControl Button 'Save key' 377 249 129 34
$form.CancelButton=$cancel
$form.AcceptButton=$save
$form.Add_Shown({$form.Activate();[void]$entry.Focus()})
$save.Add_Click({
  $value=$entry.Text.Trim()
  if($value -notmatch '^[A-Za-z0-9_\-\.]{20,512}$'){
    $status.Text='Enter just the key, without quotes or the variable name.'
    return
  }
  try {
    $content=if([IO.File]::Exists($path)){[IO.File]::ReadAllText($path)}else{''}
    $pattern='(?m)^[ \t]*(?:export[ \t]+)?GEMINI_API_KEY[ \t]*=[^\r\n]*'
    if($content -match $pattern){
      $content=$content -replace $pattern,('GEMINI_API_KEY='+$value)
    }else{
      if($content -and !$content.EndsWith("`n")){$content+="`r`n"}
      $content+='GEMINI_API_KEY='+$value+"`r`n"
    }
    [IO.File]::WriteAllText($path,$content,[Text.UTF8Encoding]::new($false))
    $entry.Clear()
    $form.DialogResult='OK'
    $form.Close()
  }catch{$status.Text='Unable to write .env.local. Check folder permissions.'}
})
try{[void]$form.ShowDialog()}finally{$entry.Clear();$form.Dispose()}
