import { sampleSize } from 'lodash'
import { setContent } from '../util';

export default class {
    constructor(opts) {
        const datasets = opts.datasets;
        this.setRandomDatasets(datasets);
    }

    setRandomDatasets(datasets) {
        var randomDatasets = sampleSize(datasets, 5);

        const randomDatasetsAsElements = randomDatasets.map(dataset => {
            var listElement = document.createElement("a");            
            listElement.className = "list-group-item list-group-item-action";
            listElement.href = dataset.url;
            listElement.innerText = `${dataset.organization} - ${dataset.title}`

            return listElement;
        })

        setContent(document.getElementById("random-datasets"), randomDatasetsAsElements)
    }
}

