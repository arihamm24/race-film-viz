const width = 900;
const height = 500;

/** Preprocessing: By cleaning and joining the data into a single table, I reduced the need for multiple preprocessors and complex filtering between files..*/

function filmPreprocessor(row) {
    return {
        title: row['Title'],
        genre: row['Genre'], //encoded by color
        productionYear: Number(row['Year']), //filter criteria
        productionCompany: row['Company'],
        state: row['State'],
        latitude: Number(row['Latitude']), //must match productionCompany
        longitude: Number(row['Longitude']) //state where production occurred!
    };
}

/** Setting Up the Map: Using the d3-geo module and the dataset linked in the ReadME and listed under files as NAME, I created a base map of
 * continental United States to include the movies in each state!
 */

const svg = d3.select('svg');
const filters = d3.select("#filters");
const legend = d3.select("#legend");

const map = svg.append('g')
                .attr('id', 'map');

d3.json("./us_states.geojson", function(error, states) {
    if (error) throw error;

    const projection = d3.geoAlbersUsa().fitExtent([[10, 10], [width-50, height]], states);
    const path = d3.geoPath(projection);

    map.selectAll('path')
        .data(states.features)
        .enter()
        .append("path")
        .attr("d", path)
        .attr('id', d => d.properties['NAME']) //i can check path ids against the company location data
        .attr("fill", "#ddd")
        .attr("stroke", "#fff");
    });

/** Interactive Function: Correspond to the decade and genre filters! */
function yearChange() {

}
function genreChange() {
    
}

// d3.csv('filename.csv', filmPreprocessor).then(function(dataset){

// });

