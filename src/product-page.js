/*
 Filename:    product-page.js
 Student:     Project Pink (prjpink2025)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-01
 Purpose:     Product Page Component
              Acts like a "Page" and can be used in the router in main.js
*/

import renderProductList from './components/product-list.js'
import {getProducts} from "./utilities/product-controller.js";
import {formatDate, formatDateTime, formatTime} from './utilities/formatter.js';

//Array of Product Objects to display on the page - should be read in by files above
//const products = await getProducts();
/*
const products = [
  {
    "id": 1,
    "title": "👁❤U Shampoo",
    "size": "600ml",
    "price": 8.99
  },
  {
    "id": 2,
    "title": "👁❤U Conditioner",
    "size": "600ml",
    "price": 9.99
  },
  {
    "id": 3,
    "title": "👁❤U Conditioner",
    "size": "1.5L",
    "price": 15.99
  },
  {
    "id": 4,
    "title": "👁❤U Shampoo",
    "size": "1.5L",
    "price": 14.99
  },
  {
    "id": 5,
    "title": "👁❤U Shampoo",
    "size": "4L",
    "price": 23.9
  },
  {
    "id": 6,
    "title": "👁❤U Conditioner",
    "size": "4L",
    "price": 27.98
  },
  {
    "id": 7,
    "title": "👁❤U Body Wash",
    "size": "950ml",
    "price": 12.99
  },
  {
    "id": 8,
    "title": "👁❤U Body Wash",
    "size": "600ml",
    "price": 20.99
  },
  {
    "id": 9,
    "title": "👁❤U Body Wash",
    "size": "4L",
    "price": 35.99
  },
  {
    "id": 10,
    "title": "👁❤U Tooth Polish",
    "size": "350ml",
    "price": 6.99
  },
  {
    "id": 11,
    "title": "👁❤U Tooth Polish",
    "size": "150ml",
    "price": 3.99
  },
  {
    "id": 12,
    "title": "👁❤U Tooth Polish",
    "size": "500ml",
    "price": 11.99
  }
];
*/

/**
 * Render function to inject content into an HTML element
 * @param {*} element - HTML element target container
 * @param {*} params - optional values, objects, or functions needed to render on the page
 */
export default async function renderProductPage(
    element = document.createElement('div'), /*default - new div element*/
    params = {title: 'Product', pageNum: 1} /*default*/
) {
    const date = new Date();
    // set the content of the element
    element.innerHTML = `
    <div>
        <h1><img src="/images/javascript.svg" class="logo vanilla" alt="JavaScript logo" />
            ${params.title}
            (page ${params.pageNum})
        </h1>
        <ol class="list-group list-group-numbered"><li>NO Products Found</li></ol>
        <a></a>
    </div>
  `;

    //OPTIONAL explicitly declare products from async fetch sort by title then price both ascending
    const products = await getProducts(
        {
            sortOrder: {fields: 'title,price', dirs: 'asc,asc'},
            paging: {page: params.pageNum, limit: 5},
        });

    //call to render the product-list component in the list-group ol element, pass the products to render in the params
    renderProductList(document.querySelector('.list-group'), {products: products});

    //return the element in case it is needed for further logic
    return element;
};
