// Copy for private surfaces. PT is primary; EN is a draft pending review (docs/LOGBOOK.md).
import { useLocale } from '../../shared/i18n/i18n.tsx';

const pt = {
  signIn: {
    eyebrow: 'Conta', title: 'Entrar',
    lead: 'Usamos um código de uso único enviado ao seu e-mail ou uma passkey deste dispositivo. Sem senhas, e nenhuma biometria chega até nós.',
    email: 'E-mail', sendCode: 'Enviar código', code: 'Código de 6 dígitos', verify: 'Entrar', resend: 'Usar outro e-mail',
    sent: 'Se o endereço for válido, um código chegou ao seu e-mail. Ele vale por 10 minutos.',
    passkey: 'Entrar com passkey',
    passkeyNote: 'A passkey usa o desbloqueio do seu aparelho (digital, rosto ou PIN). Esse dado fica no aparelho: o site recebe apenas uma assinatura.',
    addPasskey: 'Criar passkey neste dispositivo', passkeyAdded: 'Passkey criada. Da próxima vez, entre sem código.',
    signedAs: 'Conectado como', logout: 'Sair',
    devMail: 'Ambiente de desenvolvimento: o código aparece em /dev/mailbox (nenhum e-mail é enviado).',
  },
  redeem: {
    eyebrow: 'Capítulo 07 · Registro', title: 'Resgatar suas fotos',
    lead: 'Digite o código do cartão entregue pelo fotógrafo ou abra o link do QR. O código vincula as fotos desta sessão à sua conta — uma única vez.',
    code: 'Código do cartão', submit: 'Vincular fotos', placeholder: 'XXXXX-XXXXX-XXXXX-XXXXX-XXXXX-X',
    fromQr: 'Código lido do link do QR. Confira e confirme.',
    ok: (n: number, ev: string | null) => `${n} foto(s) vinculada(s)${ev ? ` — ${ev}` : ''}.`,
    already: 'Este código já está vinculado à sua conta.', goGallery: 'Ver minhas fotos',
    optional: 'Visor opcional — apenas efeito visual',
    lost: 'Perdeu o cartão? Fale com a equipe: a recuperação é feita por um operador, sem selfie e sem reconhecimento facial.',
  },
  gallery: {
    eyebrow: 'Minhas fotos', title: 'Sua galeria privada',
    lead: 'Prévias com marca d’água. Os arquivos finais são liberados somente depois que o pagamento é confirmado pelo servidor.',
    empty: 'Nenhuma foto vinculada ainda. As fotos aparecem depois que o fotógrafo publica a sua sessão.', redeem: 'Resgatar um código',
    select: 'Selecionar', selected: 'Selecionada', owned: 'Comprada', download: 'Baixar arquivo', report: 'Não sou eu nesta foto',
    reportConfirm: 'Ocultar esta foto da sua galeria e avisar a equipe para revisão?', reported: 'Foto ocultada e enviada para revisão.',
    total: 'Total', buy: 'Ir para o pagamento', clear: 'Limpar seleção', noPrice: 'Preço ainda não definido para este evento.',
    orders: 'Pedidos', viewOrder: 'Ver pedido', priceEach: 'por foto', downloading: 'Preparando link seguro…',
    alt: (i: number, ev: string) => `Prévia ${i} — ${ev}`,
    privacy: 'Pedir acesso, correção ou exclusão dos meus dados', privacySent: 'Pedido registrado. A equipe responde pelo seu e-mail.',
  },
  order: {
    eyebrow: 'Pedido',
    states: {
      pending: 'Aguardando confirmação do pagamento', paid: 'Pagamento confirmado', failed: 'Pagamento recusado',
      cancelled: 'Pedido cancelado', refunded: 'Pedido estornado — downloads suspensos', charged_back: 'Contestação — downloads suspensos',
    } as Record<string, string>,
    note: 'Voltar do checkout não confirma o pagamento: aguardamos a notificação assinada do provedor e consultamos o pagamento pelo servidor.',
    continue: 'Continuar pagamento', gallery: 'Ir para minhas fotos', items: 'foto(s)', checking: 'Verificando…',
  },
  common: {
    loading: 'Carregando…', offline: 'Servidor da área privada indisponível neste ambiente.',
    signInFirst: 'Entre na sua conta para continuar.', error: 'Algo deu errado.',
    staffOnly: 'Área restrita à equipe. Entre com uma conta autorizada.',
  },
};

type Copy = typeof pt;

const en: Copy = {
  signIn: {
    eyebrow: 'Account', title: 'Sign in',
    lead: 'We use a one-time code sent to your email or a passkey on this device. No passwords, and no biometric data ever reaches us.',
    email: 'Email', sendCode: 'Send code', code: '6-digit code', verify: 'Sign in', resend: 'Use another email',
    sent: 'If the address is valid, a code is on its way. It expires in 10 minutes.',
    passkey: 'Sign in with a passkey',
    passkeyNote: 'Passkeys use your device unlock (fingerprint, face or PIN). That stays on the device: the site only receives a signature.',
    addPasskey: 'Create a passkey on this device', passkeyAdded: 'Passkey created. Next time, sign in without a code.',
    signedAs: 'Signed in as', logout: 'Sign out',
    devMail: 'Development environment: the code is shown at /dev/mailbox (no email is sent).',
  },
  redeem: {
    eyebrow: 'Chapter 07 · Register', title: 'Claim your photos',
    lead: 'Type the code from the card the photographer gave you, or open the QR link. It links this session’s photos to your account — once.',
    code: 'Card code', submit: 'Link photos', placeholder: 'XXXXX-XXXXX-XXXXX-XXXXX-XXXXX-X',
    fromQr: 'Code read from the QR link. Check it and confirm.',
    ok: (n, ev) => `${n} photo(s) linked${ev ? ` — ${ev}` : ''}.`,
    already: 'This code is already linked to your account.', goGallery: 'See my photos',
    optional: 'Optional viewfinder — visual effect only',
    lost: 'Lost your card? Contact the team: recovery is handled by an operator, with no selfie and no face recognition.',
  },
  gallery: {
    eyebrow: 'My photos', title: 'Your private gallery',
    lead: 'Watermarked previews. Final files unlock only after the server confirms your payment.',
    empty: 'No photos linked yet. They appear once the photographer publishes your session.', redeem: 'Claim a code',
    select: 'Select', selected: 'Selected', owned: 'Purchased', download: 'Download file', report: 'This is not me',
    reportConfirm: 'Hide this photo from your gallery and ask the team to review it?', reported: 'Photo hidden and sent for review.',
    total: 'Total', buy: 'Go to payment', clear: 'Clear selection', noPrice: 'No price set for this event yet.',
    orders: 'Orders', viewOrder: 'View order', priceEach: 'per photo', downloading: 'Preparing secure link…',
    alt: (i, ev) => `Preview ${i} — ${ev}`,
    privacy: 'Request access, correction or deletion of my data', privacySent: 'Request logged. The team will reply by email.',
  },
  order: {
    eyebrow: 'Order',
    states: {
      pending: 'Waiting for payment confirmation', paid: 'Payment confirmed', failed: 'Payment declined',
      cancelled: 'Order cancelled', refunded: 'Order refunded — downloads suspended', charged_back: 'Charged back — downloads suspended',
    },
    note: 'Returning from checkout does not confirm payment: we wait for the provider’s signed notification and check the payment server-side.',
    continue: 'Continue payment', gallery: 'Go to my photos', items: 'photo(s)', checking: 'Checking…',
  },
  common: {
    loading: 'Loading…', offline: 'Private-area server unavailable in this environment.',
    signInFirst: 'Sign in to continue.', error: 'Something went wrong.',
    staffOnly: 'Staff-only area. Sign in with an authorized account.',
  },
};

export function usePrivateCopy(): Copy {
  return useLocale() === 'en' ? en : pt;
}
