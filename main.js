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

const map = svg.append('g')
                .attr('id', 'map');

/** Interactions: Tooltips and Click-to-zoom */
var tooltip = d3.select('body').append('div')
    .attr('class', 'tooltip')
    .style("font-size", "10pt")
    .style('position', 'absolute')
    .style('background-color', '#f0fab1')
    .style('border', '1px solid black')
    .style('padding', '5px')
    .style('border-radius', '5px')
    .style('pointer-events', 'none')
    .style('opacity', 0);

var tooltip2 = d3.select('body').append('div')
    .attr('class', 'tooltip')
    .style("font-size", "10pt")
    .style('position', 'absolute')
    .style('background-color', '#f0fab1')
    .style('border', '1px solid black')
    .style('padding', '5px')
    .style('border-radius', '5px')
    .style('pointer-events', 'none')
    .style('opacity', 0);

function clearTooltips() {
    tooltip.style('opacity', 0).html(null);
    tooltip2.style('opacity', 0).html(null);
}

const zoom = d3.zoom()
                .on("zoom", zoomed)
                .extent([[0, 0], [width, height]])
                .scaleExtent([1, 8])
                .filter(function() { return false; });
svg.call(zoom);
function zoomed() {
    map.attr("transform", d3.event.transform);
}
svg.on("click", function() {
    // Clicking a state path restores the company-cluster overview.
    // Bubble clicks should continue through to their own zoom handlers.
    if (d3.event.target.tagName === "path") {
        categoriesChange();
    }
});
function resetZoom() {
    svg.transition()
        .duration(500)
        .call(zoom.transform, d3.zoomIdentity);
}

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
    clearTooltips();

    var selectedGenre = d3.select("#genreSelect").node();
    var genreCategory = selectedGenre.options[selectedGenre.selectedIndex].value;

    var selectedYears = d3.select("#yearSelect").node();
    var yearCategory = selectedYears.options[selectedYears.selectedIndex].value;
    yearRange = yearCategory.split('-');
    minYear = Number(yearRange[0]);
    maxYear = Number(yearRange[1]);

    map.select(".bubbles").remove();
    map.select(".films").remove();
    map.select(".connections").remove();
    map.select(".companies").remove();
    map.select("#clicked").remove();
    resetZoom();

    updateMap(genreCategory, minYear, maxYear);
}

//helper function for radius calculation
function disperse(x,y, i, outerList, objectToModify) {
    fanRadius = Math.max(10, outerList.length)
    center = [x, y];
    const angle = 2 * Math.PI * i / outerList.length;//angle around the main cluster/circle
    objectToModify.displayX = center[0]+ fanRadius * Math.cos(angle); //horizontal offset
    objectToModify.displayY = center[1]+ fanRadius * Math.sin(angle);  //vertical offset

}
//Interactive Function: click to Zoom
const scaleFactor = 4;
function clickToZoom(d, clickedElement) {
    clearTooltips();

    var translateX = width / 2 - scaleFactor * d.x;
    var translateY = height / 2 - scaleFactor * d.y;
    const zoomTransform = d3.zoomIdentity.translate(translateX, translateY).scale(scaleFactor);
    svg.transition().duration(500).call(zoom.transform, zoomTransform);

    var moviesPerCompany = {};
    d.moviesList.forEach(movie => {
        if (!(movie.productionCompany in moviesPerCompany)) {
            moviesPerCompany[movie.productionCompany] = {
                company: movie.productionCompany,
                moviesList: [movie],
                movieCount: 1,
                x: movie.x,
                y:movie.y
            }

        } else {
            moviesPerCompany[movie.productionCompany].moviesList.push(movie);
            moviesPerCompany[movie.productionCompany].movieCount++;
        }
    });
    moviesPerCompany = Object.values(moviesPerCompany);

    //disperse companies around cluster
    fanRadius = Math.max(8, 2*moviesPerCompany.length); //how far to spread from the center based on the length of the moviesPerCompany

    moviesPerCompany.forEach((company, i) => {
       disperse(company.x, company.y, i, moviesPerCompany, company);
    });

    d3.select(clickedElement).remove();

    companyCircles = map.append("g").attr("class","companies");
    companyCircles.selectAll('circle')
        .data(moviesPerCompany)
        .enter()
        .append('circle')
        .attr("r", e => 3 * Math.sqrt(e.movieCount))
        .attr('class', 'all')
        .attr("cx", e => e.displayX)
        .attr("cy", e => e.displayY)
        .attr('style', 'stroke:black; cursor:pointer;')
        .on("mouseover", function(e) {
            d3.select(this).style('opacity', 1.0);
            tooltip2.style('left', e.displayX + 'px')
                    .style('top', e.displayY + 'px')
                    .style('opacity', 100);
            tooltip2.append('text')
                    .text(e.company + " produced "+ e.movieCount +" film(s)")
                    .style('font-weight', 'bold');
            tooltip2.append('br');
            tooltip2.append('text')
                    .text("Click to reveal films");
        })
        .on('mouseout', function() {
            tooltip2.style('opacity',0);
            tooltip2.html(null);
        })
        .on("click", function(e) {revealFilms(e, this)});
}

function revealFilms(clickedElement, thisCircle) {
    clearTooltips();

    /** to improve usability, i only want users to see the films for the clicked company.
     * so I have to remove the ones that are NOT clicked, and move the circle so that it's still visible */

    map.select("#clicked").remove();
    map.select(".films").remove();
    map.select(".connections").remove();

    const clickedCircleGroup = map.append("g").attr("id", "clicked");
    clickedCircleGroup.node().appendChild(thisCircle);
    
    map.select(".bubbles").remove();
    map.select(".companies").remove();

    var filmCircles = map.append("g").attr("class","films");
    var connections = filmCircles.insert("g").attr("class", "connections");
    
    var attributes = Object.keys(clickedElement);

    //films represented by circles around each center(company) -> calculate position
    
    clickedElement.moviesList.forEach((movie, i) => {
        if (attributes.includes("displayX")) {
            disperse(clickedElement.displayX, clickedElement.displayY,i, clickedElement.moviesList, movie);
            movie.lineX = clickedElement.displayX;
            movie.lineY = clickedElement.displayY;
        } else {
            disperse(clickedElement.x, clickedElement.y,i, clickedElement.moviesList, movie);
            movie.lineX = clickedElement.x;
            movie.lineY = clickedElement.y;
        }
        
    });
    d3.select(thisCircle).attr("r", 4); //make the center circle smaller to keep all nodes visible
    
    //adding lines to connect films to their respective companies
    connections.selectAll("line")
                .data(clickedElement.moviesList)
                .enter()
                .append("line")
                .attr("x1", d => d.displayX)
                .attr("y1", d => d.displayY)
                .attr("x2", d => d.lineX)
                .attr("y2", d => d.lineY)
                .attr("style", "stroke: black; stroke-width: 1;");
    //the film circles
    filmCircles.selectAll("circle")
            .data(clickedElement.moviesList)
            .enter()
            .append('circle')
            .attr("r", 2)
            .attr('class', d => d.genre.toLowerCase())
            .attr("cx", d => d.displayX)
            .attr("cy", d => d.displayY)
            .attr('style', 'stroke:black; cursor:pointer;')
            .on("mouseover", function(d) {
                d3.select("#filmTitle")
                    .append("text")
                    .text(d.title)
                    .attr("x", 0)
                    .attr("y", 18);
                d3.select("#filmYear")
                    .append("text")
                    .text(d.productionYear)
                    .attr("x", 0)
                    .attr("y", 18);
                d3.select("#filmCompany")
                    .append("text")
                    .text(d.productionCompany)
                    .attr("x", 0)
                    .attr("y", 18);
            })
            .on('mouseout', function() {
                d3.select("#filmTitle").html(null);
                d3.select("#filmYear").html(null);
                d3.select("#filmCompany").html(null);
            });

    map.node().appendChild(clickedCircleGroup.node());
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

    //sorting each movie company into location based clusters
    filteredMovies.forEach(movie => {
        pair = [Math.ceil(movie.x), Math.ceil(movie.y)]; //companies with overlapping locations are consolidated into one cluster
        if (!(pair in clusters)) {
            clusters[pair] = {
                companies: [movie.productionCompany],
                movieCount: 1,
                moviesList: [movie],
                x: movie.x,
                y:movie.y,
                genre: genre
            };
        } else {
            if (!(clusters[pair].companies.includes(movie.productionCompany))) {
                clusters[pair].companies.push(movie.productionCompany);
            }
            clusters[pair].movieCount++;
            clusters[pair].moviesList.push(movie); //storing the whole movie object so that I can access the company and  x/y coordinates
        }
    });

    //sort so the smaller clusters are on top!
    sortedClusters = Object.values(clusters).sort(function (a,b) {
        return b.movieCount - a.movieCount;
    });

    map.selectAll('.bubbles').remove();

    var bubblesGroup = map.append('g').attr('class', 'bubbles');
    
    //add clusters for each company
    var bubbles = bubblesGroup.selectAll("circle")
        .data(sortedClusters)
        .enter()
        .append('circle')
        .attr("r", d => 3 * Math.sqrt(d.movieCount))
        .attr('class', d => d.genre)
        .attr("cx", d => d.x)
        .attr("cy", d => d.y)
        .attr('style', 'stroke:black; cursor:pointer;')
        //tooltip setup: at the overview level, hover to see generally where companies are located
        .on("mouseover", function(d) {
            bubbles.style("opacity", 0.1);
            d3.select(this).style('opacity', 1.0);
            tooltip.style('left', d.x + 'px')
                    .style('top', d.y + 'px')
                    .style('opacity', 100);
            tooltip.append('text')
                    .text(d.companies.length == 1 ? d.companies + " produced "+ d.movieCount +" film(s)": "There are " + d.companies.length + " companies at this location. They produced a total of " + d.movieCount +" film(s)")
                    .style('font-weight', 'bold');
            tooltip.append('br');
            tooltip.append('text')
                    .text(d.companies.length == 1 ? "Click to reveal films": "Click to see which companies");
        })
        .on('mouseout', function() {
            tooltip.style('opacity',0);
            tooltip.html(null);
            bubbles.style('opacity',1.0);
        })
        /** click-to-zoom: When clicked, the viewBox should zoom to center on the clicked bubble. 
         * When there are multiple companies, they will each have their own bubble at this zoom level */
        .on("click", function (d) {
            if (d.companies.length > 1) {
                clickToZoom(d, this);
            } else {
                var translateX = width / 2 - scaleFactor * d.x;
                var translateY = height / 2 - scaleFactor * d.y;
                const zoomTransform = d3.zoomIdentity.translate(translateX, translateY).scale(scaleFactor);
                svg.transition().duration(500).call(zoom.transform, zoomTransform);
                revealFilms(d, this);
            }
        });
}
