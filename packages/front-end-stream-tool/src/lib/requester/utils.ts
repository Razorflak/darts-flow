export const getApiBaseUrlFront = (): string => {
	return `http://${window.location.hostname}:${import.meta.env.VITE_BACKEND_PORT}/api`;
};

export const getApiBaseUrlSSR = (): string => {
	return `http://localhost:${import.meta.env.VITE_BACKEND_PORT}/api`;
};
