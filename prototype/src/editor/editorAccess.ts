export const hostedEditor = import.meta.env?.VITE_WEBSITE_API === 'true';

export const canEditWebsiteDraft = (role: string) => hostedEditor || role !== 'Viewer';
export const canPublishWebsite = (role: string) => hostedEditor ? role === 'Admin' : canEditWebsiteDraft(role);
