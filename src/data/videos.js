// Videos shown on the Videos page. Paste each reel's link
// (e.g. https://www.instagram.com/reel/ABC123xyz/) into `url`, plus a short
// subtitle (three words max) and its view count, e.g. views: 12400000.
export const videoSections = [
  {
    title: 'The Bus',
    blurb: 'Renovating an old school bus into an RV and driving it across the country',
    videos: [
      { url: 'https://www.instagram.com/p/C7A40IcL0QI/', subtitle: 'One Week Recap', views: 85300000 },
      { url: 'https://www.instagram.com/p/C7zxTjuvtVX/', subtitle: 'Finishing Touches', views: 6900000 },
      { url: 'https://www.instagram.com/reel/C-DEdaIOxZX/', subtitle: 'On the Road!', views: 3800000}, 
      { url: 'https://www.instagram.com/p/C-ku8KKPJJl/', subtitle: 'Final Tour', views: 4300000 } ,
    ],
  },
  {
    title: 'The Raft',
    blurb: 'Building a three-story raft and floating it 100 miles down the Missouri river',
    videos: [
      { url: 'https://www.instagram.com/reel/DATegFyJ6cO/', subtitle: 'Make it Float', views: 4200000 },
      { url: 'https://www.instagram.com/p/DAY2DRrPs6C/', subtitle: 'Building the Frame', views: 10600000 },
      { url: 'https://www.instagram.com/reel/DBHhn90yXFg/', subtitle: 'Raft Tour', views: 25200000 },
      { url: 'https://www.instagram.com/reel/DBjFgxVJLDf/', subtitle: 'Off to Sea', views: 2700000 },
    ],
  },
  {
    title: 'More Travels',
    blurb: 'Miscellaneous fun and chaos in our journies',
    videos: [
      { url: 'https://www.instagram.com/reel/C-JTN9zPFM8/', subtitle: 'Breaking Down', views: 1900000},
      { url: 'https://www.instagram.com/reel/C_Df65VpQJS/', subtitle: 'Midwest Tour', views: 1700000 },
      { url: 'https://www.instagram.com/reel/DCEjsjmxRkM/', subtitle: 'Peak Raft Vibes', views: 1400000 },
      { url: 'https://www.instagram.com/reel/DEdGt0wSzPV/', subtitle: 'The End :(', views: 5600000 },
    ],
  },
  {
    title: 'YouTube',
    blurb: 'More detailed, long-form content',
    youtube: true,
    // Paste YouTube links (youtube.com/watch?v=… or youtu.be/…) into `url`.
    videos: [
      { url: 'https://www.youtube.com/watch?v=qYKju06QHvw', subtitle: 'Renovating the Bus', views: 158427 },
      { url: 'https://www.youtube.com/watch?v=OYnnmr_1zBA', subtitle: 'Building the Raft', views: 115892 },
    ],
  },
];
