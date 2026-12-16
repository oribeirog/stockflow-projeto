; Shared data-preservation notice. No removal of business data or licenses.
!macro customUnWelcomePage
  !define MUI_UNWELCOMEPAGE_TEXT "Este assistente remove apenas o aplicativo MENARSS Gestão Comercial.$\r$\n$\r$\nBanco, fotografias, preferências, licenças e backups externos à instalação não são apagados.$\r$\n$\r$\nOs dados comerciais permanecem em:$\r$\n%LOCALAPPDATA%\MNR Software\MNR Perfumes$\r$\n$\r$\nMantenha uma cópia de segurança. Não exclua essa pasta para reinstalar ou atualizar o aplicativo."
  !insertmacro MUI_UNPAGE_WELCOME
!macroend
