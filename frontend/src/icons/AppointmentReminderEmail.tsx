import * as React from "react";
import {
    Body,
    Container,
    Head,
    Heading,
    Hr,
    Html,
    Img,
    Preview,
    Section,
    Text,
    Link,
} from "@react-email/components";

interface AppointmentReminderEmailProps {
    customerName: string;
    appointmentDate: string; // Formatted date string
    appointmentTime: string; // Formatted time string
    serviceName: string;
    businessName: string;
    businessIcon?: string | null;
    dashboardUrl: string; // URL to manage the appointment
}

export const AppointmentReminderEmail = ({
    customerName,
    appointmentDate,
    appointmentTime,
    serviceName,
    businessName,
    businessIcon,
    dashboardUrl,
}: AppointmentReminderEmailProps) => (
    <Html>
        <Head />
        <Preview>Reminder: Your appointment with {businessName} is tomorrow!</Preview>
        <Body style={main}>
            <Container style={container}>
                {businessIcon && <Img src={businessIcon} width="48" height="48" alt={businessName} />}
                <Heading style={heading}>Appointment Reminder</Heading>
                <Text style={paragraph}>Hi {customerName},</Text>
                <Text style={paragraph}>
                    This is a friendly reminder about your upcoming appointment with {businessName} tomorrow.
                </Text>
                <Section style={detailsSection}>
                    <Text style={detailsTitle}>Appointment Details:</Text>
                    <Text style={detailsItem}><strong>Service:</strong> {serviceName}</Text>
                    <Text style={detailsItem}><strong>Date:</strong> {appointmentDate}</Text>
                    <Text style={detailsItem}><strong>Time:</strong> {appointmentTime}</Text>
                </Section>
                <Text style={paragraph}>
                    If you need to cancel or reschedule, please do so from your dashboard:
                </Text>
                <Section style={{ textAlign: "center", marginTop: "20px" }}>
                    <Link href={dashboardUrl} style={button}>
                        Manage Appointment
                    </Link>
                </Section>
                <Hr style={hr} />
                <Text style={footer}>
                    {businessName}
                </Text>
            </Container>
        </Body>
    </Html>
);

// Styles
const main = { backgroundColor: "#f6f9fc", fontFamily: "Arial, sans-serif" };
const container = { backgroundColor: "#ffffff", margin: "0 auto", padding: "20px 0 48px", width: "580px" };
const heading = { fontSize: "28px", fontWeight: "bold", marginTop: "48px" };
const paragraph = { fontSize: "16px", lineHeight: "24px", color: "#333" };
const detailsSection = { border: "1px solid #e6ebf1", borderRadius: "4px", padding: "20px", marginTop: "20px" };
const detailsTitle = { fontSize: "18px", fontWeight: "bold", margin: "0 0 10px 0" };
const detailsItem = { fontSize: "16px", margin: "4px 0" };
const button = {
    backgroundColor: "#FFA947",
    borderRadius: "5px",
    color: "#fff",
    fontSize: "16px",
    fontWeight: "bold",
    textDecoration: "none",
    textAlign: "center" as const,
    display: "inline-block",
    padding: "12px 20px",
};
const hr = { borderColor: "#e6ebf1", margin: "20px 0" };
const footer = { color: "#8898aa", fontSize: "12px", lineHeight: "16px" };

export default AppointmentReminderEmail;