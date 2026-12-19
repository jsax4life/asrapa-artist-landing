/**
 * Réglages du site artiste.
 *
 * APP_PUBLIEE : l'application mobile AsraPa n'est pas encore sur l'App Store ni sur
 * Google Play (les liens renvoient une erreur 404). Tant que la valeur est `false`,
 * tout ce qui pointe vers les stores est masqué (badges du pied de page, boutons de
 * téléchargement, lien « Télécharger l'application »). Le code QR reste visible : il mène
 * à la précommande sur asrapa.com (à changer aussi ce jour-là, voir QRCodeSection.tsx).
 * Le jour de la publication : vérifier les deux URL ci-dessous, puis passer à `true`.
 */
export const APP_PUBLIEE = false;

export const APP_STORE_URL = 'https://apps.apple.com/app/asrapa-music';
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.asrapa.music';

/** Ouvre la bonne fiche selon le téléphone (même logique que DownloadButtons). */
export function getStoreUrl(userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '') {
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod|mac os x|macintosh/.test(ua)) return APP_STORE_URL;
  return PLAY_STORE_URL;
}

/** Contacts publics (repris de Prices.tsx, Footer.tsx et de la page Publicité). */
export const WHATSAPP_URL = 'https://wa.me/23587509191';
export const WHATSAPP_PRICES_URL =
  'https://wa.me/23587509191?text=Bonjour%20AsraPa%2C%20je%20souhaite%20des%20informations%20sur%20les%20tarifs.';
export const WHATSAPP_ADS_URL =
  "https://wa.me/23587509191?text=Bonjour%20ASRAPA%20ADS%2C%20je%20souhaite%20discuter%20d%27une%20campagne%20publicitaire.";
export const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61593168059708';
export const INSTAGRAM_URL = 'https://www.instagram.com/asrapa_chad?igsi=MTEycHR4c3RpanF0cw==';
