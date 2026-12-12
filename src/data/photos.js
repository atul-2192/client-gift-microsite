// Replace these with your own photos: drop files in /public/photos and use
// src: '/photos/your-file.jpg'. Unsplash images are used as placeholders.
const u = (id, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

export const photos = [
  { id: 1, src: u('1518199266791-5375a83190b7'), title: 'Bokeh Hearts', tag: 'Hearts', h: 1.3 },
  { id: 2, src: u('1490750967868-88aa4486c946'), title: 'Yellow Tulips', tag: 'Blooms', h: 0.9 },
  { id: 3, src: u('1522057384400-681b421cfebc'), title: 'Sweet Celebration', tag: 'Us', h: 1.45 },
  { id: 4, src: u('1455659817273-f96807779a8a'), title: 'Sunflower Smiles', tag: 'Blooms', h: 1.1 },
  { id: 5, src: u('1518895949257-7621c3c786d7'), title: 'A Single Rose', tag: 'Roses', h: 1.0 },
  { id: 6, src: u('1494972308805-463bc619d34e'), title: 'Sea of Roses', tag: 'Roses', h: 1.35 },
  { id: 7, src: u('1529634806980-85c3dd6d34ac'), title: 'Promise Rings', tag: 'Us', h: 0.95 },
  { id: 8, src: u('1516589178581-6cd7833ae3b2'), title: 'Heart Hands', tag: 'Hearts', h: 1.25 },
  { id: 9, src: u('1474552226712-ac0f0961a954'), title: 'Ride Into the Sunset', tag: 'Us', h: 1.5 },
  { id: 10, src: u('1508610048659-a06b669e3321'), title: 'Rainbow Roses', tag: 'Roses', h: 1.0 },
  { id: 11, src: u('1487070183336-b863922373d4'), title: 'Flower Market', tag: 'Blooms', h: 1.2 },
  { id: 12, src: u('1496062031456-07b8f162a322'), title: 'Red Rose', tag: 'Roses', h: 0.9 },
  { id: 13, src: u('1519378058457-4c29a0a2efac'), title: 'Coral Blossoms', tag: 'Blooms', h: 1.4 },
  { id: 14, src: u('1513279922550-250c2129b13a'), title: 'Twilight Together', tag: 'Us', h: 1.05 },
  { id: 16, src: u('1462275646964-a0e3386b89fa'), title: 'Cherry Blossoms', tag: 'Blooms', h: 1.0 },
]

export const carouselPhotos = photos.slice(0, 10)

export const chapters = [
  { emoji: '🌹', front: 'The First Hello', back: 'One smile, and the whole world quietly rearranged itself around you.' },
  { emoji: '💌', front: 'Little Letters', back: 'Every message from you feels like a flower left at my door.' },
  { emoji: '🌸', front: 'Blooming Days', back: 'With you, ordinary days turn into spring — soft, bright and new.' },
  { emoji: '✨', front: 'Starry Nights', back: 'Counting stars is easy. Counting the reasons I adore you is endless.' },
  { emoji: '🎶', front: 'Our Song', back: 'Your laugh is my favourite melody. I’d play it on repeat forever.' },
  { emoji: '💞', front: 'Always', back: 'Whatever comes next, I hope it has your name written all over it.' },
]

export const notes = [
  { text: 'You make my heart bloom 🌷', color: '#ffd6e0', rot: -6 },
  { text: 'Soumya = my favourite word', color: '#fff1b8', rot: 4 },
  { text: 'Smile more, it suits you ✨', color: '#d8f3dc', rot: -3 },
  { text: 'Forever & always 💖', color: '#e0d4ff', rot: 7 },
  { text: 'You are my sunshine ☀️', color: '#ffe5d0', rot: -8 },
  { text: 'Petals, poems & you 🌹', color: '#cdeefe', rot: 3 },
]
