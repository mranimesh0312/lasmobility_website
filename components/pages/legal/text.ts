/**
 * The wording of the two legal pages, copied character for character from the
 * pages they replace (app/(legacy)/_retired/privacy and /terms). The layout
 * may change; these words may not, until approved text is supplied.
 */
export interface LegalDoc {
  /** Search-result title and description, as the old page had them. */
  metaTitle: string;
  metaDescription: string;
  title: string;
  /** The notice printed under the title. */
  notice: string;
  sections: { heading: string; body: string }[];
}

export const PRIVACY: LegalDoc = {
  metaTitle: "Privacy Policy",
  metaDescription: "Privacy Policy for LAS Mobility. Startup-friendly placeholder policy for review before launch.",
  title: "Privacy Policy",
  notice:
    "This is a startup-friendly placeholder policy for website launch preparation. LAS Mobility should have this reviewed by qualified legal counsel before production use.",
  sections: [
    {
      heading: "Information We Collect",
      body:
        "LAS Mobility may collect account information, contact details, company information, fleet configuration data, location-related vehicle data, device health data, usage analytics, and support communications when you use the platform or contact us.",
    },
    {
      heading: "How We Use Information",
      body:
        "We use information to provide fleet tracking and analytics services, operate dashboards and alerts, improve platform reliability, respond to support requests, secure accounts, and communicate about product updates or demo requests.",
    },
    {
      heading: "Fleet and Location Data",
      body:
        "Fleet operations may involve GPS, trip, geofence, speed, idle, route, and device data. Customers are responsible for ensuring they have appropriate rights, notices, and consents for their fleet, drivers, employees, and authorized users.",
    },
    {
      heading: "Data Sharing",
      body:
        "We do not sell personal information. We may share data with trusted service providers that support hosting, analytics, communication, security, and product operations, subject to appropriate confidentiality and data protection obligations.",
    },
    {
      heading: "Security",
      body:
        "LAS Mobility is designed as a secure cloud platform with role-based access and operational safeguards. No system is completely secure, and customers should use strong account practices and appropriate internal policies.",
    },
    {
      heading: "Data Retention",
      body:
        "We retain information for as long as needed to provide services, comply with legal obligations, resolve disputes, and support legitimate business purposes unless a different period is required by contract or law.",
    },
    {
      heading: "Contact",
      body:
        "Questions about privacy can be sent to support@lasmobility.com.",
    },
  ],
};

export const TERMS: LegalDoc = {
  metaTitle: "Terms of Service",
  metaDescription: "Terms of Service for LAS Mobility. Startup-friendly placeholder terms for legal review before launch.",
  title: "Terms of Service",
  notice:
    "These are placeholder terms for early-stage website use. LAS Mobility should complete legal review before relying on them for customers or commercial contracts.",
  sections: [
    {
      heading: "Use of Services",
      body:
        "LAS Mobility provides fleet management, vehicle tracking, analytics, alerts, and mobility intelligence tools for business use. Customers and users must use the services lawfully and in accordance with applicable agreements and policies.",
    },
    {
      heading: "Accounts and Access",
      body:
        "Customers are responsible for maintaining accurate account information, protecting login credentials, managing role-based access, and ensuring authorized users follow internal security and operational policies.",
    },
    {
      heading: "Customer Responsibilities",
      body:
        "Customers are responsible for fleet devices, vehicle installation, driver and employee notices, regulatory compliance, consent requirements, and lawful use of GPS, telematics, and operational data.",
    },
    {
      heading: "Platform Availability",
      body:
        "LAS Mobility aims to provide reliable services, but availability may be affected by maintenance, network conditions, device connectivity, third-party providers, or events outside reasonable control.",
    },
    {
      heading: "Intellectual Property",
      body:
        "The website, platform, software, design, content, trademarks, and related materials are owned by LAS Mobility or its licensors. Customers retain rights to their business data subject to applicable agreements.",
    },
    {
      heading: "Limitations",
      body:
        "The platform provides operational visibility and decision support. Customers remain responsible for business decisions, safety policies, compliance, dispatch actions, and field operations.",
    },
    {
      heading: "Contact",
      body:
        "Questions about these terms can be sent to support@lasmobility.com.",
    },
  ],
};
