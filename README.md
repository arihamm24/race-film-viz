# Mapping Productions of African-American Films in the US from 1909 - 1930

## Data Cleaning

- Though the original dataset contains 4 CSV files, I only used **companies.csv** and **films.csv** in my viz.
- To simplify the geovisualization, I changed the format of the *Location* column in **companies.csv** from City, State to State only to more neatly map to the GeoJSON file used for the map projection. I also discarded data points **without locations** (number) or **with non-US locations** (number).
- In the **films.csv** file, I removed films **without production companies** OR **without production dates**. In cases where multiple companies or dates were provided, I selected the first listed company and the earlier date. I also simplified MM/DD/YYYY formatted dates to be year only!
- Once both files were edited, I removed any films whose production companies had been removed and vice versa.

After data cleaning, I was ultimately mapping X different films released between 1909-19XX from Y different companies in the United States. **This data is stored in the folder cleaned_data.**

To view the original dataset, see the file named **posner_data**, or access the Zenodo link under Sources!

## How to Deploy

## Key Features

- **Map:** I used the d3-geo module and the GeoJSON dataset listed in sources to create the map that is the basis of this visualization. These films were largely produced by companies in the continental US, so those states are the features included in this map.
- **Stylized Filters:** I added Genre and Year filters to reveal where and when different genres of films were being produced. These filters were stylized to look like film reels!
- **Linked Component:** 

## Sources

Posner, M., Berry, M., Cifor, M., Contreras, K., Girma, H., Lam, W., & Yoshioka, A. (2016). Race Film Database (Version 1.2) [Dataset]. Zenodo. [https://doi.org/10.5281/zenodo.160585](https://doi.org/10.5281/zenodo.160585)

