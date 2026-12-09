import { connectivityApi as api } from "@/lib/axios";

export const conectividadService = {
  async getClientChats(id, page = 1, limit = 50) {
    const { data } = await api.get(`/messages/client/${id}`, { params: { page, limit } });
    return data;
  },


  async getClientEmails(id) {
    const { data } = await api.get(`/email/client/${id}`);
    return data;
  },

  async getWhatsappSettings() {
    const { data } = await api.get('/settings/whatsapp');
    return data;
  },

  async validateWhatsapp(payload = {}) {
    const { data } = await api.post('/settings/whatsapp/validate', payload);
    return data;
  },

  async saveWhatsappSettings(settingsData) {
    const { data } = await api.post('/settings/whatsapp', settingsData);
    return data;
  },

  async completeEmbeddedSignup(payload) {
    const { data } = await api.post('/settings/whatsapp/embedded-signup', payload);
    return data;
  },

  async disconnectWhatsapp() {
    const { data } = await api.post('/settings/whatsapp/disconnect');
    return data;
  },

  async getEmailSettings() {
    const { data } = await api.get('/settings/email');
    return data;
  },

  async saveEmailSettings(settingsData) {
    const { data } = await api.post('/settings/email', settingsData);
    return data;
  },

  async sendReceiptWhatsapp(formData) {
    const { data } = await api.post('/messages/send-receipt', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  }
};
