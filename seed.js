const names = 'Ananya Kabir Meera Arjun Diya Rohan Kavya Ishaan Tara Neil Aditi Dev Naina Vihaan Riya Aryan Sana Kiran Maya Tejas Isha Varun Anika Samar Leela Aditya Noor Avi Sia Yash'.split(' ');
const cities = ['Hyderabad','Pune','Bengaluru','Chennai','Mumbai','Delhi'];
const hobbies = [
  ['Photography','Coffee','I collect pictures of old signboards and strong opinions about filter coffee.'],
  ['Music','Cooking','I make playlists for long drives and dosa for slow Sundays.'],
  ['Books','Walking','Usually halfway through a mystery novel or lost in a secondhand bookshop.'],
  ['Cycling','Food','My favourite weekend route ends at a breakfast stall.'],
  ['Art','Cinema','Ask me about the last film I sketched a scene from.'],
  ['Hiking','Travel','I keep a list of sunrise spots worth waking up for.'],
  ['Gardening','Tea','My balcony is a tiny herb garden. Mint tea is always on the menu.']
];
export const profiles = names.map((name,index) => {
  const [first,second,bio] = hobbies[index % hobbies.length];
  return {id:index+1,name,age:20+index%8,city:cities[index%6],interests:[first,second],bio,photo:'/portraits/'+(index+1)+'.svg'};
});
