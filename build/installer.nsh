; Validation installer only. No commercial data or license files are touched.
!macro customInit
  MessageBox MB_OKCANCEL|MB_ICONEXCLAMATION|MB_DEFBUTTON2 "MENARSS Gestão Comercial — INSTALADOR DE VALIDAÇÃO$\r$\n$\r$\nNÃO LIBERADO PARA DISTRIBUIÇÃO COMERCIAL.$\r$\n$\r$\nUse somente em ambiente descartável, com dados sintéticos. Não instale sobre o ambiente habitual do cliente.$\r$\n$\r$\nA ativação legítima e as decisões de segurança pendentes ainda precisam ser concluídas." /SD IDCANCEL IDCANCEL validationCancelled
  Goto validationAccepted
  validationCancelled:
    SetErrorLevel 2
    Quit
  validationAccepted:
!macroend

!include "${BUILD_RESOURCES_DIR}\installer-common.nsh"
