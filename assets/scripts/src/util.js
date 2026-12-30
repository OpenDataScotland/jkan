import { isEmpty } from 'lodash'

// Returns the first element inside container (default: the document) with the given data-hook
export function queryByHook(hook, container = document) {
  return container.querySelector(`[data-hook~="${hook}"]`)
}

// Returns every element inside container (default: the document) with the given data-hook
export function queryAllByHook(hook, container = document) {
  return container.querySelectorAll(`[data-hook~="${hook}"]`)
}

export function queryByComponent(component, container = document) {
  return container.querySelectorAll(`[data-component~="${component}"]`)
}

// Replaces the container's content. Accepts a string of HTML or text, an element,
// or an array of either
export function setContent(container, content) {
  const items = [].concat(content)
  if (items.every(item => typeof item === 'string')) {
    container.innerHTML = items.join('')
  } else {
    container.replaceChildren(...items)
  }
}

// Builds a query string from a flat object of parameters
export function toQueryString(params) {
  return new URLSearchParams(params).toString()
}

// Fetches and parses JSON, rejecting on HTTP errors as well as network errors
export function getJSON(url) {
  return fetch(url).then(response => {
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${url}`)
    return response.json()
  })
}

export function setParams(params) {
  let newUrl = window.location.href.split('?')[0]
  if (!isEmpty(params)) newUrl += '?' + toQueryString(params)
  window.history.replaceState(null, null, newUrl)
}

// Meant to mimic Jekyll's slugify function
// https://github.com/jekyll/jekyll/blob/master/lib/jekyll/utils.rb#L142
export function slugify(text) {
  return text.toString().toLowerCase().trim()
    .replace(/[^a-zA-Z0-9]/g, '-')  // Replace non-alphanumeric chars with -
    .replace(/\-\-+/g, '-')         // Replace multiple - with single -
    .replace(/^\-|\-$/i, '')        // Remove leading/trailing hyphen
}


const BLOCK_ELEMENTS = new Set([
  'ADDRESS', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'DD', 'DIV', 'DL', 'DT', 'FIELDSET',
  'FIGCAPTION', 'FIGURE', 'FOOTER', 'FORM', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'HEADER', 'HR', 'LI', 'MAIN', 'NAV', 'OL', 'P', 'PRE', 'SECTION', 'TABLE',
  'TBODY', 'TD', 'TFOOT', 'TH', 'THEAD', 'TR', 'UL'
])

// Index the full description without tags, attributes or non-content text.
export function htmlToSearchText(html) {
  if (!html || !/[<&]/.test(html)) return html || ''

  const template = document.createElement('template')
  template.innerHTML = html
  const content = template.content
  content.querySelectorAll('style, script, noscript, title, [hidden]').forEach(node => node.remove())

  // Keep paragraphs apart but preserve words split by inline formatting.
  for (const node of content.querySelectorAll('*')) {
    if (node.tagName === 'BR' || BLOCK_ELEMENTS.has(node.tagName)) {
      node.before(' ')
      node.after(' ')
    }
  }
  return content.textContent
}

// Returns the first line of an HTML string, keeping its inline markup, and
// shortens it to maxLength characters at a word boundary, adding an ellipsis.
// A line ends at a <br>, a newline in the text, or the edge of a block element,
// once some visible text has been seen.
export function clipHtml(html, maxLength) {
  if (!html) return ''

  const source = new DOMParser().parseFromString(html, 'text/html').body
  const output = document.createElement('div')
  let length = 0
  let started = false
  let done = false

  const addText = (text, target) => {
    if (!started) {
      text = text.trimStart()
      if (!text) return
      started = true
    }
    const newline = text.indexOf('\n')
    if (newline !== -1) {
      text = text.slice(0, newline)
      done = true
    }

    if (length + text.length > maxLength) {
      const room = maxLength - length
      const lastSpace = text.lastIndexOf(' ', room)
      text = text.slice(0, lastSpace > 0 ? lastSpace : room).trimEnd() + '…'
      done = true
    }
    length += text.length
    target.append(text)
  }

  const walk = (node, target) => {
    for (const child of node.childNodes) {
      if (done) return
      if (child.nodeType === Node.TEXT_NODE) {
        addText(child.textContent, target)
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const isBlock = BLOCK_ELEMENTS.has(child.tagName)
        if (started && (child.tagName === 'BR' || isBlock)) {
          done = true
          return
        }
        if (child.tagName === 'BR') continue
        const copy = child.cloneNode(false)
        target.append(copy)
        walk(child, copy)
        if (started && isBlock) done = true
      }
    }
  }

  walk(source, output)
  return output.innerHTML
}

// Given an object of filters to use, returns a function to be used by _.filter()
export function createDatasetFilters(filters) {
  return function (dataset) {
    const conditions = []
    if (filters.organization) {
      conditions.push(dataset.organization && slugify(dataset.organization) === filters.organization)
    }
    if (filters.category) {
      conditions.push(dataset.category && slugify(dataset.category).indexOf(filters.category) !== -1)
    }
    if (filters.fileType) {          
      conditions.push(dataset.resources && dataset.resources.some(function (item) { return slugify(item.format) == filters.fileType }))
    }
    if (filters.orgType) {
      conditions.push(dataset.org_type && slugify(dataset.org_type) === filters.orgType)
    }
    if (filters.dateFrom) {
      const dateCreated = new Date(dataset.date_created)
      const dateFrom = new Date(filters.dateFrom)
      conditions.push(!isNaN(dateCreated) && dateCreated >= dateFrom)
    }
    if (filters.dateTo) {
      const dateCreated = new Date(dataset.date_created)
      const dateTo = new Date(filters.dateTo)
      conditions.push(!isNaN(dateCreated) && dateCreated <= dateTo)
    }
    if (filters.updatedFrom) {
      const dateUpdated = new Date(dataset.date_updated)
      const updatedFrom = new Date(filters.updatedFrom)
      conditions.push(!isNaN(dateUpdated) && dateUpdated >= updatedFrom)
    }
    if (filters.updatedTo) {
      const dateUpdated = new Date(dataset.date_updated)
      const updatedTo = new Date(filters.updatedTo)
      conditions.push(!isNaN(dateUpdated) && dateUpdated <= updatedTo)
    }
    return conditions.every(function (value) { return !!value })
  }
}

// Collapses a bootstrap list-group to only show a few items by default
// Number of items to show can be specified in [data-show] attribute or passed as param
export function collapseListGroup(container, show) {
  if (!show) show = container.dataset.show || 5
  show = Number(show)

  const itemsToHide = [...container.querySelectorAll('.list-group-item')]
    .filter((item, index) => index >= show && !item.classList.contains('active'))
  if (itemsToHide.length) {
    const setHidden = hidden => itemsToHide.forEach(item => { item.hidden = hidden })
    const moreText = 'Show ' + itemsToHide.length + ' more...'
    setHidden(true)

    const toggleButton = document.createElement('a')
    toggleButton.href = '#'
    toggleButton.className = 'list-group-item'
    toggleButton.textContent = moreText
    let isExpanded = false

    toggleButton.addEventListener('click', function (e) {
      e.preventDefault()
      isExpanded = !isExpanded
      setHidden(!isExpanded)
      toggleButton.textContent = isExpanded ? 'Show less' : moreText
    })

    container.append(toggleButton)
  }
}

// Applies a basic regex replace on a YAML string for each property in a data object
export function updateYamlString(yamlString, updateObject) {
  for (let key in updateObject) {
    const regex = new RegExp(`^( *${key}: +?).*`, 'm')
    const match = yamlString.match(regex)
    if (match) {
      yamlString = yamlString.replace(regex, match[1] + updateObject[key])
    } else {
      yamlString += `\n${key}: ${updateObject[key]}`
    }
  }
  return yamlString
}
