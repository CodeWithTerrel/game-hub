/*
 Filename:    product-controller.js
 Student:     Project Pink (prjpink2025)
 Course:      COSA 195 (Systems Project)
 Date:        2025-05-01
 Purpose:     Products Controller
              Contains methods that make various RESTful fetch requests to the /products route on the api server
              See Documentation: https://github.com/typicode/json-server/tree/v0?tab=readme-ov-file#table-of-contents
*/

/**
 * getProducts function makes GET HTTPRequest to /products route on the api
 * allows for paging, sorting, and text searches via params object
 * @param params   paging:{page:1,limit:999}, sortOrder:{fields:'id',dirs:'asc'}, textSearch:''
 * @returns {Promise<any|*[]>}
 */
export async function getProducts(params={}){

    //transform the params.textSearch in a URL query string so that API server does a text search
    const searchQuery =  params.textSearch?.length ? `q=${params.textSearch}` : '';

    //transform the params.sortOrder in a URL query string so that API server sorts the items by the fields and direction
    const sortQuery =  params.sortOrder ? `_sort=${params.sortOrder.fields ?? 'id'}&_order=${params.sortOrder.dirs ?? 'asc'}` : '';

    //transform the params.paging in a URL query string so API server returns a subset of items based on the page num and the limit per page
    const pagingQuery =  params.paging ? `_page=${params.paging.page ?? '1'}&_limit=${params.paging.limit ??'999'}` : '';

    //join the various query strings into a full URL and fetch - wait for result
    const result = await fetch(`/api/products?${searchQuery}&${sortQuery}&${pagingQuery}`);

    //if result does not have an OK status then return an empty array
    if (!result.ok) { return [] }

    //parse the JSON from the result into a JS array of Product objects - wait for parsing to complete then return
    return await result.json();
}
