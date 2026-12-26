/* Site settings.

   bookingEmail: put the booking address between the quotes and the enquiry form
   starts sending to it, through formsubmit.co (free, no account). The first
   enquiry triggers a confirmation email to that address: open it and click
   "Activate". Until then, visitors copy their enquiry and send it on Instagram.

   music: background songs, played one after the other. To add one, put the MP3 in the
   audio folder and add a line below. Empty the list to switch the music off.

   analytics: visitor statistics from sabilytics.com. Copy the site ID from your
   Sabilytics dashboard (Install). Nothing loads while siteId is empty. */
window.SITE = {
  bookingEmail: '',
  music: [
    { file: 'audio/agbara.mp3', title: 'Agbara' },
    { file: 'audio/brand-new-day.mp3', title: 'Brand New Day' },
    { file: 'audio/standing-remix.mp3', title: 'Standing (Remix)' }
  ],
  analytics: { siteId: '', domain: 'jaymikee.vercel.app' },
  instagram: 'https://www.instagram.com/jay_mikee/'
};

/* Loads Sabilytics on the live site only, so previews and local testing are not counted */
(function (a) {
  if (!a.siteId || location.hostname !== a.domain) return;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.sabilytics.com/script.js';
  s.setAttribute('data-site', a.siteId);
  s.setAttribute('data-domain', a.domain);
  document.head.appendChild(s);
})(window.SITE.analytics);
