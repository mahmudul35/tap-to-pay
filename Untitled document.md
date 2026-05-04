# **Functional Requirements Specification (FRS)**

## **Project Name**

**TapDonate Europe**

Contactless donation & event payment terminal platform powered by  
 Stripe  
 and  
 Stripe Terminal

---

# **1\. Project Overview**

## **1.1 Purpose**

Build a secure contactless payment platform that enables:

* Donation collection  
* Event payment collection  
* Fixed amount tap-to-pay  
* Real-time reporting  
* Remote terminal management

using physical payment readers.

---

## **1.2 Primary Goal**

Allow users to complete payment within **under 10 seconds**

Flow:

Select Amount  
 → Tap Card/Phone  
 → Payment Success

---

# **2\. Business Objectives**

The platform shall:

### **BO-1**

Enable organizations to collect cashless donations

### **BO-2**

Support event ticket / contribution payments

### **BO-3**

Reduce payment friction

### **BO-4**

Provide centralized reporting

### **BO-5**

Support multi-organization onboarding

---

# **3\. User Roles**

---

## **3.1 Platform Admin**

Responsible for:

* Managing organizations  
* Monitoring transactions  
* Configuring terminals  
* System analytics

---

## **3.2 Organization Admin**

Responsible for:

* Viewing donations  
* Managing campaigns  
* Downloading reports  
* Customizing terminal screen

---

## **3.3 Terminal Operator**

Responsible for:

* Deploying device  
* Checking connectivity  
* Starting terminal session

---

## **3.4 Donor / Customer**

Can:

* Select payment amount  
* Tap card / mobile wallet  
* Complete payment

No login required

---

# **4\. System Architecture**

---

## **4.1 Frontend**

Terminal App:

React / React Native

Dashboard:

React

---

## **4.2 Backend**

Need Firebase. We need real time everything.

## **4.4 Payment Infrastructure**

Stripe Terminal

---

## **4.5 Reader Hardware**

Preferred:

* Stripe Reader M2

Optional:

* Stripe WisePOS E

---

# **5\. Functional Requirements**

---

# **MODULE 1: Authentication**

---

## **FR-1.1 Platform Admin Login**

System shall allow secure login.

Input:

* Email  
* Password

Validation:

* Required fields  
* Invalid credentials message

---

## **FR-1.2 Organization Login**

Secure login with RBAC

---

# **MODULE 2: Organization Management**

---

## **FR-2.1 Create Organization**

Admin can create organization

Fields:

* Organization Name  
* Legal Entity  
* Stripe Connected Account ID  
* Country  
* Contact Email  
* Status

---

## **FR-2.2 Update Organization**

Admin can edit details

---

## **FR-2.3 Disable Organization**

Prevent terminal transactions

---

# **MODULE 3: Campaign Management**

---

## **FR-3.1 Create Campaign**

Fields:

* Campaign Name  
* Description  
* Goal Amount  
* Currency  
* Start Date  
* End Date

---

## **FR-3.2 Assign Campaign to Terminal**

One campaign can be assigned to multiple terminals

---

## **FR-3.3 Campaign Status**

Statuses:

* Draft  
* Active  
* Paused  
* Completed

---

# **MODULE 4: Terminal Management**

---

## **FR-4.1 Register Terminal**

Fields:

* Terminal Name  
* Reader Serial  
* Location  
* Organization

---

## **FR-4.2 Pair Reader**

System shall:

Discover available readers  
 Connect reader  
 Verify connectivity

---

## **FR-4.3 Terminal Health Status**

Display:

* Online  
* Offline  
* Battery %  
* Last Payment Time

---

## **FR-4.4 Remote Restart Command**

Admin can restart terminal session

---

# **MODULE 5: Donation Payment Flow**

---

## **FR-5.1 Display Amount Options**

System shall display configurable buttons.

Example:

€5  
 €10  
 €20  
 €50

---

## **FR-5.2 Custom Amount**

Optional numeric input

Min:  
 €1

Max:  
 €500

---

## **FR-5.3 Payment Initialization**

System shall create payment intent

Required:

* Amount  
* Currency  
* Organization  
* Campaign

---

## **FR-5.4 Reader Payment Prompt**

Display:

**Tap card or mobile wallet**

---

## **FR-5.5 Payment Success**

Display:

Thank you screen

Include:

* Amount paid  
* Timestamp

---

## **FR-5.6 Payment Failure**

Display reason:

* Declined  
* Timeout  
* Connection lost

Retry button required

---

# **MODULE 6: Event Payment Flow**

---

## **FR-6.1 Product Selection**

Display event pricing tiers

Example:

Standard €20  
 VIP €50

---

## **FR-6.2 Quantity Selection**

Optional

---

## **FR-6.3 Ticket Confirmation**

Generate payment reference

---

# **MODULE 7: Dashboard Analytics**

---

## **FR-7.1 Real-time Metrics**

Display:

* Today total  
* Transaction count  
* Success rate  
* Active terminals

---

## **FR-7.2 Graph Reports**

Daily / Weekly / Monthly

---

## **FR-7.3 Terminal-wise Analytics**

Per terminal performance

---

# **MODULE 8: Transaction History**

---

## **FR-8.1 View Transactions**

Columns:

* Transaction ID  
* Amount  
* Organization  
* Terminal  
* Status  
* Date

---

## **FR-8.2 Search & Filter**

By:

* Date  
* Terminal  
* Campaign  
* Status

---

## **FR-8.3 Export**

CSV / Excel

---

# **MODULE 9: Branding Customization**

---

## **FR-9.1 Upload Logo**

Organization-specific

---

## **FR-9.2 Theme Customization**

* Background image  
* Button color  
* Thank-you screen

---

## **FR-9.3 Multilingual Support**

Phase 1:

* English  
* Italian

Future:

* French  
* German

---

# **MODULE 10: Notifications**

---

## **FR-10.1 Payment Alerts**

Optional real-time notification

---

## **FR-10.2 Daily Summary Email**

Automated

---

# **MODULE 11: Stripe Integration**

---

## **FR-11.1 PaymentIntent Creation**

System shall create via backend API

---

## **FR-11.2 Reader Processing**

System shall send collect payment command

---

## **FR-11.3 Payment Confirmation**

Capture payment

---

## **FR-11.4 Webhook Handling**

Events:

payment\_intent.succeeded

payment\_intent.payment\_failed

terminal.reader.action\_succeeded

terminal.reader.action\_failed

---

# **6\. Non-Functional Requirements**

---

## **Performance**

Payment screen response:

\< 2 sec

Transaction confirmation:

\< 8 sec

---

## **Availability**

99.5%

---

## **Security**

PCI compliance through  
 Stripe

HTTPS mandatory

JWT auth

Encrypted secrets

---

## **Scalability**

Support:

1000 terminals

Concurrent dashboard users:  
 500

---

# **7\. UI Screens**

---

## **Screen 1**

Organiztion name+ Reson for fund+Amount Selection

---

## **Screen 2**

Tap Card

---

## **Screen 3**

Processing

---

## **Screen 4**

Success

---

## **Screen 5**

Failure / Retry

---

## **Dashboard Screens**

* Login  
* Overview  
* Organizations  
* Campaigns  
* Terminals  
* Transactions  
* Reports  
* Settings

---

# **8\. API Requirements**

---

## **Auth APIs**

POST /login

POST /logout

---

## **Organization APIs**

GET /organizations

POST /organizations

PUT /organizations/:id

---

## **Campaign APIs**

POST /campaigns

GET /campaigns

---

## **Terminal APIs**

POST /terminal/register

POST /terminal/connect

GET /terminal/status

---

## **Payment APIs**

POST /payment/create-intent

POST /payment/process

POST /payment/confirm

---

## **Webhook API**

POST /webhooks/stripe

---

# **9\. MVP Scope**

Phase 1 build only:

✅ Fixed amount donation  
 ✅ Reader connection  
 ✅ Payment success/fail  
 ✅ Dashboard  
 ✅ Reports

---

# **10\. Tech Stack Recommendation**

Frontend:  
 React

Backend:  
 Firebase

Payments:  
 Stripe Terminal

