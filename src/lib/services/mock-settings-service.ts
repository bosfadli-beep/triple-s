// Temporary mock service for settings until DB schema is ready
export const MockSettingsService = {
  async getGeneralSettings() {
    return {
      schoolName: "SD Presiden",
      npsn: "20212345",
      address: "Jl. Pendidikan No. 1, Jakarta",
      email: "admin@sdpresiden.sch.id",
      phone: "(021) 555-1234",
    };
  },
  async getAcademicSettings() {
    return {
      kktp: "75",
      gradingScale: "0-100 (Standard)",
      enableP5: true,
    };
  },
  async getFinanceSettings() {
    return {
      lateFee: "0",
      autoHideReport: true,
      autoReceipt: true,
    };
  },
  async getCommunicationSettings() {
    return {
      smtpHost: "smtp.mailgun.org",
      smtpPort: "587",
      smtpUser: "postmaster@sdpresiden.sch.id",
      smtpPass: "********",
    };
  },
  async getAISettings() {
    return {
      defaultModel: "OpenAI (GPT-4o)",
      apiKey: "sk-................................",
      enableAIQuestions: true,
      enableAIFeedback: true,
    };
  },
  async getMyExamSettings() {
    return {
      randomQuestions: true,
      randomOptions: true,
      autoSubmit: true,
      strictMode: false,
    };
  },
  async getSecuritySettings() {
    return {
      sessionTimeout: "120",
      enforceMFA: false,
      enableAudit: true,
    };
  },
  async getIntegrationSettings() {
    return {
      dapodikUrl: "https://api.dapodik.kemdikbud.go.id/v1",
      dapodikToken: "................................",
      enableAutoSync: false,
    };
  },
  async saveSettings(module: string, data: Record<string, unknown>) {
    console.log(`Saved ${module} settings:`, data);
    return { success: true };
  }
};
