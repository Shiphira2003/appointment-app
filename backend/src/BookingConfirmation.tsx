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
} from "@react-email/components";

interface BookingConfirmationEmailProps {
    customerName: string;
    appointmentDate: string; // Formatted date string, e.g., "Tuesday, June 25, 2024"
    appointmentTime: string; // Formatted time string, e.g., "2:00 PM"
    serviceName: string;
    durationMins: number;
    businessName: string;
    businessIcon?: string | null;
}

const baseUrl = process.env.CORS_ORIGIN || "http://localhost:3000";

export const BookingConfirmationEmail = ({
    customerName,
    appointmentDate,
    appointmentTime,
    serviceName,
    durationMins,
    businessName,
    businessIcon,
}: BookingConfirmationEmailProps) => (
    <Html>
        <Head />
        <Preview>Your Appointment with {businessName} is Confirmed!</Preview>
        <Body style={main}>
            <Container style={container}>
                {businessIcon && <Img src={businessIcon} width="48" height="48" alt={businessName} />}
                <Heading style={heading}>Your Appointment is Confirmed!</Heading>
                <Text style={paragraph}>Hi {customerName},</Text>
                <Text style={paragraph}>
                    This is a confirmation that you have successfully booked an appointment with {businessName}.
                </Text>
                <Section style={detailsSection}>
                    <Text style={detailsTitle}>Appointment Details:</Text>
                    <Text style={detailsItem}><strong>Service:</strong> {serviceName}</Text>
                    <Text style={detailsItem}><strong>Date:</strong> {appointmentDate}</Text>
                    <Text style={detailsItem}><strong>Time:</strong> {appointmentTime}</Text>
                    <Text style={detailsItem}><strong>Duration:</strong> {durationMins} minutes</Text>
                </Section>
                <Text style={paragraph}>
                    If you need to cancel or reschedule, please manage your appointment through your dashboard.
                </Text>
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
const hr = { borderColor: "#e6ebf1", margin: "20px 0" };
const footer = { color: "#8898aa", fontSize: "12px", lineHeight: "16px" };

export default BookingConfirmationEmail;