/* Site settings.

   bookingEmail: put the booking address between the quotes and the enquiry form
   starts sending to it, through formsubmit.co (free, no account). The first
   enquiry triggers a confirmation email to that address: open it and click
   "Activate". Until then, visitors copy their enquiry and send it on Instagram.

   music: background songs, played one after the other. To add one, put the MP3 in the
   audio folder and add a line below. Empty the list to switch the music off. */
window.SITE = {
  bookingEmail: '',
  music: [
    { file: 'audio/agbara.mp3', title: 'Agbara' },
    { file: 'audio/brand-new-day.mp3', title: 'Brand New Day' },
    { file: 'audio/standing-remix.mp3', title: 'Standing (Remix)' }
  ],
  instagram: 'https://www.instagram.com/jay_mikee/'
};
