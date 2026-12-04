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

/** Variables for DOM elements*/
const svg = d3.select('svg');
const filters = d3.select("#filters");
const legend = d3.select("#legend");

// TODO: Create one HTML tooltip here, outside updateMap, so redraws reuse it.
var tooltip = d3.select('body').append('div')
    .attr('class', 'tooltip')
    .style("font-size", "10pt")
    .style('position', 'absolute')
    .style('background-color', 'white')
    .style('border', '1px solid black')
    .style('padding', '5px')
    .style('border-radius', '5px')
    .style('pointer-events', 'none') // Keep the tooltip from blocking the mouse
    .style('opacity', 0);
const map = svg.append('g')
                .attr('id', 'map');

/** Setting Up the Map: Using the d3-geo module and the dataset linked in the ReadME and the us_states.geojson file, I created a base map of
 * continental United States to include the movies in each state! Then I load the csv file for the clusters/bubbles.
 */


var projection;

d3.json("./us_states.geojson", function(error, states) {
    if (error) throw error;

    projection = d3.geoAlbersUsa().fitExtent([[10, 10], [width-50, height]], states);
    const path = d3.geoPath(projection);

    var statesPaths = map.append('g').attr("id", "states")

    statesPaths.selectAll('path')
        .data(states.features)
        .enter()
        .append("path")
        .attr("d", path)
        .attr('id', d => d.properties['NAME']) //i can check path ids against the company location data
        .attr("fill", "#ddd")
        .attr("stroke", "#fff");

    drawWhenReady();
    });

var movies;
d3.csv('movie_dataset.csv', filmPreprocessor, function (error, dataset){
    if (error) throw error;

    movies = dataset;
    drawWhenReady();
});
function drawWhenReady() { //waits for both files to load and render
    if (!projection || !movies) return;

    //cx and cy based on projection of coordinates for each film
    movies.forEach(movie => {
        var pointProjection = projection([movie.longitude, movie.latitude]);

        movie.x = pointProjection[0];
        movie.y = pointProjection[1];
        
    });

    updateMap('all', 1909, 1915);
}

/** Mapping the Data */

//Interactive Function: Correspond to the decade and genre filters!
function categoriesChange() {
    var selectedGenre = d3.select("#genreSelect").node();
    var genreCategory = selectedGenre.options[selectedGenre.selectedIndex].value;

    var selectedYears = d3.select("#yearSelect").node();
    var yearCategory = selectedYears.options[selectedYears.selectedIndex].value;
    yearRange = yearCategory.split('-');
    minYear = Number(yearRange[0]);
    maxYear = Number(yearRange[1]);

    updateMap(genreCategory, minYear, maxYear);
}

function updateMap(genre, minYear, maxYear) {
    var filteredMovies;
    var clusters = {};

    if (genre == 'all') {
        filteredMovies = movies.filter(d => d.productionYear >= minYear && d.productionYear <= maxYear);
    } else {
        filteredMovies = movies.filter(function (d) {
            if ((d.productionYear >= minYear && d.productionYear <= maxYear) && d.genre.toLowerCase() == genre) {
                return d;
            }
        });
    }

    filteredMovies.forEach(movie => {
        company = movie.productionCompany;
        if (!(company in clusters)) {
            clusters[company] = {
                name: movie.productionCompany,
                movieCount: 1,
                moviesList: [movie],
                cx: movie.x,
                cy:movie.y,
                genre: genre
            };
        } else {
            clusters[company].movieCount++;
            clusters[company].moviesList.push(movie);
        }
    });

    console.log(clusters);

    map.selectAll('#bubbles').remove();

    var bubblesGroup = map.append('g').attr('id', 'bubbles');
    
    //add clusters for each company
    var bubbles = bubblesGroup.selectAll("circle")
        .data(Object.values(clusters))
        .enter()
        .append('circle')
        .attr("r", d => 5 * Math.sqrt(d.movieCount))
        .attr('class', d => d.genre)
        .attr("cx", d => d.cx)
        .attr("cy", d => d.cy)
        .attr('style', 'stroke:black; cursor:pointer;');

       /** .on("mouseover", function(d) {
             tooltip.style('left', d.cx + 'px')
                    .style('top', d.cy + 'px')
                    .style('opacity', 100);
            tooltip.append('text').text(d.name).style('font-weight', 'bold');
            tooltip.append('br');
            tooltip.append('text').text("Click to zoom for film information");
        })
        .on('mouseout', function() {
            tooltip.style('opacity',0);
            tooltip.html(null);
        })*/
}
