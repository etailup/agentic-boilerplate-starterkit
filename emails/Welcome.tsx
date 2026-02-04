import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components"
import * as React from "react"

import { styles } from "./styles"

interface WelcomeEmailProps {
  name: string
  dashboardUrl?: string
  unsubscribeUrl?: string
}

export function WelcomeEmail({
  name,
  dashboardUrl = "https://yourapp.com/dashboard",
  unsubscribeUrl = "https://yourapp.com/dashboard/settings",
}: WelcomeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Welcome to the app!</Preview>
      <Body style={styles.main}>
        <Container style={styles.container}>
          <Heading style={styles.heading}>Welcome aboard, {name}!</Heading>
          <Text style={styles.text}>
            Thanks for joining. We&apos;re excited to have you!
          </Text>
          <Text style={styles.text}>
            Get started by exploring your dashboard.
          </Text>
          <Section style={{ marginTop: "24px" }}>
            <Button style={styles.button} href={dashboardUrl}>
              Go to Dashboard
            </Button>
          </Section>
          <Text style={styles.footer}>
            YourApp, Inc. | 123 Main St, San Francisco, CA 94105{"\n"}
            <Link href={unsubscribeUrl} style={{ color: "#999999" }}>
              Manage email preferences
            </Link>
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export default WelcomeEmail
