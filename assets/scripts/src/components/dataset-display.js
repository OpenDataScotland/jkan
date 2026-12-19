import Modal from 'bootstrap/js/dist/modal'
import tmpDatasetMixedContentModal from '../templates/dataset-mixed-content-modal'

import { queryAllByHook } from '../util'

export default class {
  constructor(opts) {
    const elements = {
      resourceItems: queryAllByHook('resource-item', opts.el)
    }

    // Mixed content catcher for HTTP links
    elements.resourceItems.forEach(resourceItem => resourceItem.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link || !resourceItem.contains(link)) return;

      const currentLink = link.href;
      if (currentLink.startsWith('http://')) {
        // Prevent link nav because it will fail anyways
        e.preventDefault();

        // Grab the original dataset link
        const originalDatasetUrl = document.getElementById('original-dataset-link')?.getAttribute('href');

        // Generate a modal and append it to the page body
        const modalMarkup = tmpDatasetMixedContentModal(currentLink, originalDatasetUrl);
        document.body.insertAdjacentHTML('beforeend', modalMarkup);

        // Trigger the modal and set it to destroy itself on close
        const modalElement = document.getElementById('mixed-content-warning-modal');
        const modalInstance = new Modal(modalElement);

        modalElement.addEventListener('hidden.bs.modal', () => {
          modalInstance.dispose();
          modalElement.remove();
        }, { once: true });

        modalInstance.show();

        const button = document.getElementById('mixed-content-warning-clipboard');
        button.addEventListener('click', () => {
          navigator.clipboard.writeText(currentLink)
            .then(() => {
              button.innerHTML = '<i class="fa-solid fa-clipboard-check"></i> Copied!';
            })
            .catch(() => {
              // Clipboard access can be refused, so select the URL for a manual copy instead
              button.closest('.input-group').querySelector('input').select();
              button.textContent = 'Press Ctrl+C or ⌘C to copy';
            });
        })
      }
    }))
  }
}
