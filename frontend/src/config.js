// backend url ohne version, für navigation mit hateos links
export const API_ORIGIN = import.meta.env.VITE_API_URL;
export const API_VERSION = import.meta.env.VITE_API_VERSION || "v1";

// backend url mit version, für pfade wie /characters im frontend
export const API_BASE_URL = `${API_ORIGIN}/${API_VERSION}`;
