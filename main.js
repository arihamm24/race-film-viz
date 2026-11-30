const width = 900;
const height = 500;

/** Preprocessing: Assuming I will have to work with both cleaned CSV files, 
 * I have two preprocessor functions for each file extracting necessary and overlapping information from each row .
 * I will cross reference productionCompany and companyName to visualize relevant data points.*/

function filmPreprocessor(row) {
    return {
        title: row['Title'],
        genre: row['Genre'], //encoded by color
        productionDate: row['Production Date'], //filter criteria
        productionCompany: row['Production Company'] //reference for geolocation
    };
}

function companyPreprocessor(row) {
    return {
        companyName: row['Name'], //must match productionCompany
        location: row['Location'] //state where production occurred!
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

