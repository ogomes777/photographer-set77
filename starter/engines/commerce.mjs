// Pure helpers only. The server must verify identity, fetch trusted data and transact.
export function canPreview({userId,photo,grant}){return Boolean(userId&&photo?.state==='published'&&grant&&grant.userId===userId&&grant.photoId===photo.id&&!grant.revokedAt)}
export function canDownload({userId,photo,grant,entitlement,order}){return canPreview({userId,photo,grant})&&Boolean(entitlement&&entitlement.userId===userId&&entitlement.photoId===photo.id&&!entitlement.revokedAt&&order?.id===entitlement.orderId&&order?.userId===userId&&order?.state==='paid')}
export function quote(photoIds, trustedPrices, permittedIds){
 if(!Array.isArray(photoIds)||!photoIds.length||photoIds.length>100)throw Error('Invalid cart');
 const ids=[...new Set(photoIds)];let total=0;
 for(const id of ids){if(!permittedIds.has(id))throw Error('Not permitted');const cents=trustedPrices.get(id);if(!Number.isSafeInteger(cents)||cents<0)throw Error('Invalid price');total+=cents;if(!Number.isSafeInteger(total))throw Error('Total overflow')}
 return {ids,totalCents:total,currency:'BRL'};
}
// Only invoke after webhook signature validation and provider API retrieval; do not trust client data.
export function matchesPayment(order,payment){return Boolean(order?.state==='pending'&&payment?.status==='approved'&&payment.externalReference===order.id&&payment.currency==='BRL'&&order.currency==='BRL'&&Number.isSafeInteger(order.totalCents)&&order.totalCents>0&&payment.amountCents===order.totalCents)}
