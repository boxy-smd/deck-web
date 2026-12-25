// Sem React: o layout (Server Component) importa o script daqui.
export const MOTION_STORAGE_KEY = 'deck:reduce-motion'
export const REDUCE_MOTION_CLASS = 'reduce-motion'

/** Script inline do <head>: aplica a classe antes da primeira pintura. */
export const motionBootScript = `try{if(localStorage.getItem('${MOTION_STORAGE_KEY}')==='1')document.documentElement.classList.add('${REDUCE_MOTION_CLASS}')}catch(e){}`
