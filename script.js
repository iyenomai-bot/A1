const BASE_URL = 'https://gnews.io/api/v4';


const getHeadlines = async (category) => {
  const url = `${BASE_URL}/top-headlines?category=${category}&lang=en&max=10&apikey=${API_KEY}`;
  const response = await fetch(url);
  const data = await response.json();
  console.log(data);
};

getHeadlines('technology');