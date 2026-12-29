
import json
import uuid
import streamlit as st

from groq import Groq
from supabase import create_client
from streamlit_mic_recorder import speech_to_text


# =========================================================
# PRAJA AI | EPOCH INTELLIGENCE
# UI 2.0 — PREMIUM EDITION
# =========================================================

st.set_page_config(
    page_title="PRAJA AI | Public Assistance",
    page_icon="🏛️",
    layout="wide",
    initial_sidebar_state="expanded"
)

MODEL = "openai/gpt-oss-20b"

CATEGORIES = [
    "Water supply",
    "Electricity",
    "Roads",
    "Streetlights",
    "Sanitation",
    "Revenue and land",
    "Other"
]

STATUSES = [
    "Received",
    "Under Review",
    "Assigned",
    "In Progress",
    "Resolved",
    "Rejected"
]


# =========================================================
# PREMIUM DESIGN SYSTEM
# =========================================================

st.markdown("""
<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap');

:root {
    --navy: #101B35;
    --blue: #3767F5;
    --cyan: #54D8E8;
    --muted: #71809B;
    --surface: #FFFFFF;
    --border: #E6ECF5;
}

html, body, [class*="css"] {
    font-family: 'DM Sans', sans-serif;
}

.stApp {
    background:
        radial-gradient(ellipse at 5% 0%, rgba(75,132,255,.12), transparent 35%),
        radial-gradient(ellipse at 95% 10%, rgba(76,216,232,.10), transparent 30%),
        #F5F8FE;
    color: var(--navy);
}

[data-testid="stHeader"] {
    background: transparent;
}

.block-container {
    max-width: 1240px;
    padding-top: 2rem;
    padding-bottom: 3rem;
}

[data-testid="stSidebar"] {
    background: linear-gradient(180deg, #101B35 0%, #17294B 100%);
}

[data-testid="stSidebar"] * {
    color: #F3F7FF !important;
}

[data-testid="stSidebar"] [data-testid="stRadio"] label {
    background: rgba(255,255,255,.055);
    padding: 12px 14px;
    border-radius: 12px;
    margin-bottom: 7px;
}

[data-testid="stSidebar"] [data-testid="stRadio"] label:hover {
    background: rgba(255,255,255,.13);
}

.hero {
    background: linear-gradient(120deg, #101B35 0%, #1D3C78 60%, #267AAB 100%);
    padding: 48px 42px;
    border-radius: 28px;
    color: white;
    position: relative;
    overflow: hidden;
    box-shadow: 0 18px 50px rgba(24,54,105,.18);
    margin-bottom: 25px;
}

.hero:after {
    content: "";
    position: absolute;
    width: 290px;
    height: 290px;
    right: -80px;
    top: -130px;
    border-radius: 50%;
    background: rgba(255,255,255,.09);
    box-shadow: 0 0 0 35px rgba(255,255,255,.035),
                0 0 0 75px rgba(255,255,255,.025);
}

.hero h1 {
    font-family: 'Manrope', sans-serif;
    font-size: clamp(36px, 5vw, 56px);
    font-weight: 800;
    letter-spacing: -2px;
    margin: 0;
    color: white;
}

.hero p {
    font-size: 16px;
    line-height: 1.7;
    color: #DCE9FF;
    max-width: 650px;
}

.hero-tag {
    display: inline-block;
    border: 1px solid rgba(255,255,255,.25);
    background: rgba(255,255,255,.10);
    padding: 7px 14px;
    border-radius: 40px;
    font-size: 12px;
    letter-spacing: 1px;
    margin-bottom: 16px;
}

.section-title {
    color: #142344;
    font-family: 'Manrope', sans-serif;
    font-weight: 800;
    letter-spacing: -.6px;
    font-size: 25px;
    margin-top: 12px;
}

.section-subtitle {
    color: #78859B;
    font-size: 14px;
    margin-top: -9px;
    margin-bottom: 22px;
}

.feature-card {
    background: white;
    border: 1px solid #E7EDF7;
    border-radius: 19px;
    padding: 22px;
    box-shadow: 0 8px 24px rgba(20,45,90,.045);
    min-height: 145px;
}

.feature-icon {
    font-size: 25px;
    margin-bottom: 12px;
}

.feature-card h4 {
    color: #18294A;
    margin: 0 0 7px 0;
    font-size: 16px;
}

.feature-card p {
    color: #78859B;
    font-size: 13px;
    line-height: 1.55;
    margin: 0;
}

.panel {
    background: white;
    border: 1px solid #E5EBF5;
    border-radius: 21px;
    padding: 24px;
    box-shadow: 0 9px 30px rgba(20,45,90,.045);
    margin-bottom: 18px;
}

.result-card {
    background: linear-gradient(135deg, #FFFFFF, #F1F7FF);
    border: 1px solid #DDE9FC;
    border-radius: 20px;
    padding: 25px;
    margin: 14px 0;
}

.status-pill {
    display: inline-block;
    background: #EAF1FF;
    color: #315AC6;
    padding: 7px 13px;
    border-radius: 30px;
    font-size: 12px;
    font-weight: 700;
}

div[data-testid="stMetric"] {
    background: white;
    border: 1px solid #E5EBF5;
    border-radius: 17px;
    padding: 18px;
    box-shadow: 0 7px 22px rgba(20,45,90,.04);
}

div[data-testid="stMetricLabel"] {
    color: #77849A;
}

div[data-testid="stMetricValue"] {
    color: #17294B;
    font-weight: 800;
}

.stButton > button {
    background: linear-gradient(110deg, #3767F5, #269CCF);
    color: white;
    border: none;
    border-radius: 12px;
    min-height: 47px;
    font-weight: 700;
    transition: all .2s ease;
    box-shadow: 0 7px 18px rgba(55,103,245,.15);
}

.stButton > button:hover {
    color: white;
    border: none;
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgba(55,103,245,.25);
}

.stTextInput input, .stTextArea textarea,
.stSelectbox div[data-baseweb="select"] {
    border-radius: 12px;
}

div[data-testid="stExpander"] {
    background: white;
    border: 1px solid #E5EBF5;
    border-radius: 15px;
    overflow: hidden;
}

hr {
    border-color: #E6ECF5;
}

.footer {
    text-align: center;
    padding: 20px;
    color: #8793A8;
    font-size: 12px;
}

.small-label {
    color: #77849A;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
}

.tracking-box {
    background: linear-gradient(120deg, #122344, #24558B);
    padding: 24px;
    border-radius: 18px;
    color: white;
}

.tracking-box h3 {
    color: white;
}

.tracking-box p {
    color: #D9E8FF;
}

@media (max-width: 700px) {
    .block-container {
        padding-left: 1rem;
        padding-right: 1rem;
    }
    .hero {
        padding: 30px 23px;
        border-radius: 21px;
    }
    .hero h1 {
        font-size: 38px;
    }
}
</style>
""", unsafe_allow_html=True)


# =========================================================
# SESSION STATE
# =========================================================

DEFAULTS = {
    "analysis_result": None,
    "analysis_locality": "",
    "analysis_area": "",
    "analysis_complaint": "",
    "tracking_id": None,
    "sb_client": None,
    "officer_user": None,
    "officer_role": None,
    "officer_department": None,
    "citizen_problem": "",
    "citizen_locality": "",
    "citizen_language": "Telugu",
    "portal_page": "Citizen Portal"
}

for key, value in DEFAULTS.items():
    if key not in st.session_state:
        st.session_state[key] = value


# =========================================================
# CONNECTIONS
# =========================================================

def get_supabase_client():

    if st.session_state["sb_client"] is None:
        st.session_state["sb_client"] = create_client(
            st.secrets["SUPABASE_URL"],
            st.secrets["SUPABASE_ANON_KEY"]
        )

    return st.session_state["sb_client"]


def get_groq_client():

    return Groq(
        api_key=st.secrets["GROQ_API_KEY"]
    )


# =========================================================
# AI ANALYSIS
# =========================================================

def analyze_problem(complaint, language):

    client = get_groq_client()

    prompt = f"""
You are PRAJA AI, a public problem-solving assistant
for citizens in Visakhapatnam district, Andhra Pradesh.

Citizen language: {language}
Citizen problem: {complaint}

Choose exactly one category from:
{CATEGORIES}

Return valid JSON only:

{{
 "summary": "Short problem summary",
 "category": "One category from the list",
 "explanation": "Explain the problem simply",
 "steps": ["Step 1", "Step 2", "Step 3"],
 "documents": ["Document suggestions if relevant"],
 "priority": "Normal or Urgent",
 "clarification": "Important question if needed",
 "department": "Responsible department name"
}}

Rules:
- Respond in the selected language.
- Use simple practical language.
- Never invent officer names, phone numbers or laws.
- Do not invent fees or deadlines.
- Never claim a complaint is registered.
- Do not assume all roads belong to Roads and Buildings.
- If jurisdiction is unclear, explain that it needs confirmation.
- Do not ask for sensitive personal information.
"""

    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": "Return only valid JSON."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        response_format={"type": "json_object"},
        max_completion_tokens=1000
    )

    result = json.loads(
        response.choices[0].message.content
    )

    if result.get("category") not in CATEGORIES:
        result["category"] = "Other"

    if not result.get("department"):
        result["department"] = result["category"]

    if not isinstance(result.get("steps"), list):
        result["steps"] = []

    if not isinstance(result.get("documents"), list):
        result["documents"] = []

    return result


# =========================================================
# OFFICIAL DIRECTORY
# =========================================================

def find_contacts(category, area_type):

    supabase = get_supabase_client()

    response = (
        supabase.table("directory_contacts")
        .select("*")
        .eq("category", category)
        .eq("is_active", True)
        .execute()
    )

    contacts = response.data or []
    filtered = []

    for contact in contacts:

        contact_area = (
            contact.get("area_type") or "district"
        ).lower()

        if area_type == "not sure":
            filtered.append(contact)

        elif contact_area in [
            "any",
            area_type,
            "district"
        ]:
            filtered.append(contact)

    source_ids = list({
        c.get("source_id")
        for c in filtered
        if c.get("source_id") is not None
    })

    sources = {}

    if source_ids:

        source_response = (
            supabase.table("directory_sources")
            .select("*")
            .in_("id", source_ids)
            .execute()
        )

        for source in source_response.data or []:
            sources[str(source["id"])] = source

    for contact in filtered:

        contact["display_department"] = (
            contact.get("department")
            or contact.get("department_name")
            or "Department not specified"
        )

        contact["display_designation"] = (
            contact.get("officer_designation")
            or contact.get("designation")
            or "Office contact"
        )

        contact["source_record"] = sources.get(
            str(contact.get("source_id"))
        )

    return filtered


def display_contacts(category, area_type):

    st.markdown(
        '<div class="section-title">Official department contacts</div>',
        unsafe_allow_html=True
    )

    st.markdown(
        '<div class="section-subtitle">Information retrieved from the PRAJA AI directory.</div>',
        unsafe_allow_html=True
    )

    try:

        contacts = find_contacts(category, area_type)

        if not contacts:
            st.info(
                "No matching contact is currently available in our directory."
            )
            return

        for contact in contacts:

            with st.container(border=True):

                st.markdown(
                    "**" + contact["display_department"] + "**"
                )

                st.write(contact["display_designation"])

                if contact.get("phone"):
                    st.write("📞 " + str(contact["phone"]))

                if contact.get("email"):
                    st.write("✉️ " + str(contact["email"]))

                if contact.get("office_address"):
                    st.write(
                        "📍 " + str(contact["office_address"])
                    )

                source = contact.get("source_record")

                if source:

                    if source.get("source_url"):
                        st.markdown(
                            f"[View official source]({source['source_url']})"
                        )

                    st.caption(
                        "Source: "
                        + str(source.get("source_name", "Official listing"))
                        + " | Checked: "
                        + str(source.get("checked_on", "Unavailable"))
                    )

                st.caption(
                    "An official directory listing does not independently confirm the current officer."
                )

    except Exception as e:
        st.error("Could not retrieve directory contacts.")
        st.exception(e)


# =========================================================
# CITIZEN COMPLAINT SUBMISSION
# =========================================================

def submit_complaint(result):

    supabase = get_supabase_client()

    response = supabase.rpc(
        "submit_public_complaint",
        {
            "p_category": result.get("category", "Other"),
            "p_description": st.session_state["analysis_complaint"],
            "p_language": st.session_state["citizen_language"],
            "p_locality": st.session_state["analysis_locality"],
            "p_area_type": st.session_state["analysis_area"],
            "p_ai_summary": result.get("summary", ""),
            "p_department": result.get(
                "department",
                result.get("category", "Other")
            )
        }
    ).execute()

    return response.data


# =========================================================
# CITIZEN TRACKING
# =========================================================

def citizen_tracking():

    st.markdown(
        '<div class="section-title">Track your complaint</div>',
        unsafe_allow_html=True
    )

    st.markdown(
        '<div class="section-subtitle">Enter your tracking ID to view the latest PRAJA AI record.</div>',
        unsafe_allow_html=True
    )

    with st.container(border=True):

        tracking_input = st.text_input(
            "Complaint tracking ID",
            placeholder="Paste your tracking ID here",
            key="tracking_lookup_input"
        )

        if st.button(
            "CHECK STATUS",
            use_container_width=True
        ):

            try:

                tracking_uuid = str(
                    uuid.UUID(tracking_input.strip())
                )

                response = get_supabase_client().rpc(
                    "check_public_complaint",
                    {
                        "p_tracking_id": tracking_uuid
                    }
                ).execute()

                records = response.data or []

                if not records:

                    st.warning(
                        "No complaint found for this tracking ID."
                    )

                else:

                    record = records[0]

                    st.success("Complaint record found!")

                    st.markdown(
                        f"""
                        <div class="result-card">
                            <div class="small-label">Current status</div>
                            <h2>{record["status"]}</h2>
                            <p><b>Category:</b> {record["category"]}</p>
                            <p><b>Locality:</b> {record["locality"]}</p>
                            <p><b>Department:</b> {record["department"]}</p>
                        </div>
                        """,
                        unsafe_allow_html=True
                    )

                    st.write(
                        "**Submitted:**",
                        record["created_at"]
                    )

                    st.write(
                        "**Last updated:**",
                        record["updated_at"]
                    )

                    st.caption(
                        "This shows the status recorded in PRAJA AI. It does not independently confirm government action."
                    )

            except ValueError:
                st.error("Please enter a valid tracking ID.")

            except Exception as e:
                st.error("Could not check complaint status.")
                st.exception(e)


# =========================================================
# OFFICER AUTHENTICATION
# =========================================================

def officer_logout():

    try:
        get_supabase_client().auth.sign_out()
    except Exception:
        pass

    st.session_state["sb_client"] = None
    st.session_state["officer_user"] = None
    st.session_state["officer_role"] = None
    st.session_state["officer_department"] = None

    st.rerun()


def officer_login():

    st.markdown(
        """
        <div class="hero">
            <div class="hero-tag">RESTRICTED ACCESS</div>
            <h1>Officer Portal</h1>
            <p>Secure access for authorized PRAJA AI administrators and officers.</p>
        </div>
        """,
        unsafe_allow_html=True
    )

    st.markdown(
        '<div class="section-title">Welcome back</div>',
        unsafe_allow_html=True
    )

    st.markdown(
        '<div class="section-subtitle">Sign in with your authorized account.</div>',
        unsafe_allow_html=True
    )

    with st.container(border=True):

        with st.form("officer_login_form"):

            email = st.text_input(
                "Official email",
                placeholder="Enter your email"
            )

            password = st.text_input(
                "Password",
                type="password",
                placeholder="Enter your password"
            )

            submitted = st.form_submit_button(
                "SIGN IN",
                use_container_width=True
            )

        if submitted:

            if not email.strip() or not password:
                st.warning("Enter your email and password.")
                return

            try:

                supabase = get_supabase_client()

                response = supabase.auth.sign_in_with_password(
                    {
                        "email": email.strip(),
                        "password": password
                    }
                )

                user = response.user

                if not user:
                    st.error("Login failed.")
                    return

                st.session_state["officer_user"] = user.id
                st.rerun()

            except Exception:
                st.error(
                    "Login failed. Check your credentials or contact your administrator."
                )


def get_officer_role():

    supabase = get_supabase_client()
    user_id = st.session_state["officer_user"]

    response = (
        supabase.table("user_roles")
        .select("*")
        .eq("user_id", user_id)
        .eq("is_active", True)
        .execute()
    )

    roles = response.data or []

    if not roles:
        return None

    return roles[0]


# =========================================================
# OFFICER DASHBOARD
# =========================================================

def officer_dashboard():

    if not st.session_state["officer_user"]:
        officer_login()
        return

    try:

        role = get_officer_role()

        if not role:

            st.error(
                "Your account does not have an active PRAJA AI role."
            )

            st.warning(
                "Contact the system administrator for access."
            )

            if st.button("LOG OUT"):
                officer_logout()

            return

        role_name = role["role"]
        department = role.get("department")

        st.session_state["officer_role"] = role_name
        st.session_state["officer_department"] = department

        left, right = st.columns([4, 1])

        with left:

            st.markdown(
                """
                <div class="hero">
                    <div class="hero-tag">PRAJA AI CONTROL CENTRE</div>
                    <h1>Dashboard</h1>
                    <p>Monitor citizen complaints and manage their progress.</p>
                </div>
                """,
                unsafe_allow_html=True
            )

            st.caption(
                "Signed in as: " + role_name.replace("_", " ").title()
            )

            if department:
                st.caption("Department: " + department)

        with right:
            if st.button("LOG OUT", use_container_width=True):
                officer_logout()

        supabase = get_supabase_client()

        query = (
            supabase.table("complaints")
            .select("*")
            .order("created_at", desc=True)
        )

        if role_name == "officer":

            query = query.eq(
                "assigned_to",
                st.session_state["officer_user"]
            )

        elif role_name == "department_head":

            query = query.eq(
                "department",
                department
            )

        elif role_name != "admin":

            st.error("Unknown role.")
            return

        response = query.execute()
        complaints = response.data or []

        total = len(complaints)

        pending = sum(
            1 for c in complaints
            if c["status"] not in ["Resolved", "Rejected"]
        )

        resolved = sum(
            1 for c in complaints
            if c["status"] == "Resolved"
        )

        in_progress = sum(
            1 for c in complaints
            if c["status"] == "In Progress"
        )

        st.markdown(
            '<div class="section-title">Overview</div>',
            unsafe_allow_html=True
        )

        c1, c2, c3, c4 = st.columns(4)

        c1.metric("Total complaints", total)
        c2.metric("Pending", pending)
        c3.metric("In progress", in_progress)
        c4.metric("Resolved", resolved)

        # Analytics

        if role_name in ["admin", "department_head"]:

            st.markdown(
                '<div class="section-title">Analytics</div>',
                unsafe_allow_html=True
            )

            if complaints:

                import pandas as pd

                df = pd.DataFrame(complaints)

                col1, col2 = st.columns(2)

                with col1:

                    st.markdown("**Status distribution**")
                    st.bar_chart(df["status"].value_counts())

                with col2:

                    st.markdown("**Complaint categories**")
                    st.bar_chart(df["category"].value_counts())

                if role_name == "admin":

                    st.markdown("**Department distribution**")
                    st.bar_chart(df["department"].value_counts())

                st.markdown("**Top localities**")
                st.bar_chart(df["locality"].value_counts().head(10))

            else:
                st.info("No complaint records available yet.")

        # Complaint management

        st.markdown(
            '<div class="section-title">Complaint management</div>',
            unsafe_allow_html=True
        )

        st.markdown(
            '<div class="section-subtitle">Review records and update their progress.</div>',
            unsafe_allow_html=True
        )

        if not complaints:

            st.info(
                "No complaints are currently available to your account."
            )

        else:

            for complaint in complaints:

                title = (
                    str(complaint["category"])
                    + " — "
                    + str(complaint["locality"])
                    + " | "
                    + str(complaint["status"])
                )

                with st.expander(title):

                    st.write(
                        "**Tracking ID:**",
                        complaint["tracking_id"]
                    )

                    st.write(
                        "**Description:**",
                        complaint["description"]
                    )

                    st.write(
                        "**AI summary:**",
                        complaint.get("ai_summary") or "Unavailable"
                    )

                    st.write(
                        "**Department:**",
                        complaint["department"]
                    )

                    st.write(
                        "**Area:**",
                        complaint["area_type"]
                    )

                    st.write(
                        "**Submitted:**",
                        complaint["created_at"]
                    )

                    st.write(
                        "**Assigned officer:**",
                        complaint.get("assigned_to") or "Not assigned"
                    )

                    new_status = st.selectbox(
                        "Update status",
                        STATUSES,
                        index=(
                            STATUSES.index(complaint["status"])
                            if complaint["status"] in STATUSES
                            else 0
                        ),
                        key="status_" + complaint["id"]
                    )

                    remarks = st.text_area(
                        "Officer remarks",
                        value=complaint.get("officer_remarks") or "",
                        key="remarks_" + complaint["id"]
                    )

                    if st.button(
                        "SAVE STATUS",
                        key="save_" + complaint["id"]
                    ):

                        try:

                            update_data = {
                                "status": new_status,
                                "officer_remarks": remarks
                            }

                            update_response = (
                                supabase.table("complaints")
                                .update(update_data)
                                .eq("id", complaint["id"])
                                .execute()
                            )

                            if update_response.data:
                                st.success("Complaint status updated.")
                                st.rerun()
                            else:
                                st.error("No complaint was updated.")

                        except Exception as e:
                            st.error("Status update failed.")
                            st.exception(e)

                    # Admin assignment

                    if role_name == "admin":

                        st.markdown("**Assign complaint**")

                        try:

                            role_response = (
                                supabase.table("user_roles")
                                .select(
                                    "user_id, role, department, is_active"
                                )
                                .eq("is_active", True)
                                .execute()
                            )

                            eligible = [
                                r for r in (role_response.data or [])
                                if r["role"] == "officer"
                                and r.get("department") == complaint["department"]
                            ]

                            options = {
                                "Not assigned": None
                            }

                            for officer in eligible:
                                options[officer["user_id"]] = officer["user_id"]

                            current = complaint.get("assigned_to")

                            selected = st.selectbox(
                                "Choose officer",
                                list(options.keys()),
                                index=(
                                    list(options.keys()).index(current)
                                    if current in options
                                    else 0
                                ),
                                key="assign_" + complaint["id"]
                            )

                            if st.button(
                                "ASSIGN OFFICER",
                                key="assign_btn_" + complaint["id"]
                            ):

                                assigned_id = options[selected]

                                assign_response = (
                                    supabase.table("complaints")
                                    .update({
                                        "assigned_to": assigned_id,
                                        "status": (
                                            "Assigned"
                                            if assigned_id
                                            else "Under Review"
                                        )
                                    })
                                    .eq("id", complaint["id"])
                                    .execute()
                                )

                                if assign_response.data:
                                    st.success("Assignment updated.")
                                    st.rerun()
                                else:
                                    st.error("Assignment was not updated.")

                        except Exception as e:
                            st.error("Could not load officer assignments.")
                            st.exception(e)

        st.caption(
            "Dashboard data reflects records currently stored in PRAJA AI. It does not establish that a government department has received or resolved a complaint."
        )

    except Exception as e:

        st.error("Could not load the officer dashboard.")
        st.exception(e)


# =========================================================
# CITIZEN PORTAL
# =========================================================

def citizen_dashboard():

    st.markdown(
        """
        <div class="hero">
            <div class="hero-tag">YOUR VOICE. YOUR COMMUNITY. YOUR PRAJA.</div>
            <h1>PRAJA AI</h1>
            <h2 style="color:#DCE9FF;font-size:24px;">
                మీ సమస్య ఏమిటి?
            </h2>
            <p>
                What is your problem? Tell us in Telugu or English.
                We'll help you understand the issue and find relevant official contacts.
            </p>
        </div>
        """,
        unsafe_allow_html=True
    )

    # Feature cards

    f1, f2, f3 = st.columns(3)

    with f1:
        st.markdown(
            """
            <div class="feature-card">
                <div class="feature-icon">🎙️</div>
                <h4>Speak naturally</h4>
                <p>Describe your problem using your voice.</p>
            </div>
            """,
            unsafe_allow_html=True
        )

    with f2:
        st.markdown(
            """
            <div class="feature-card">
                <div class="feature-icon">🤖</div>
                <h4>Understand clearly</h4>
                <p>Get simple AI-powered guidance.</p>
            </div>
            """,
            unsafe_allow_html=True
        )

    with f3:
        st.markdown(
            """
            <div class="feature-card">
                <div class="feature-icon">🏢</div>
                <h4>Find the right office</h4>
                <p>View relevant contacts from our directory.</p>
            </div>
            """,
            unsafe_allow_html=True
        )

    st.write("")

    tab1, tab2 = st.tabs([
        "✨ Report a problem",
        "🔎 Track a complaint"
    ])

    # -----------------------------------------------------
    # REPORT PROBLEM
    # -----------------------------------------------------

    with tab1:

        st.markdown(
            '<div class="section-title">Tell us what happened</div>',
            unsafe_allow_html=True
        )

        st.markdown(
            '<div class="section-subtitle">You can speak or type. No citizen account is required.</div>',
            unsafe_allow_html=True
        )

        language_choice = st.selectbox(
            "Choose your language / భాష ఎంచుకోండి",
            ["Telugu", "English"],
            key="citizen_language_choice"
        )

        st.session_state["citizen_language"] = language_choice

        speech_language = (
            "te-IN" if language_choice == "Telugu"
            else "en-IN"
        )

        with st.container(border=True):

            st.markdown("**🎙️ Voice input**")

            spoken_text = speech_to_text(
                language=speech_language,
                use_container_width=True,
                just_once=True,
                key="praja_microphone"
            )

            if spoken_text:
                st.session_state["citizen_problem"] = spoken_text

            complaint = st.text_area(
                "Describe your problem",
                key="citizen_problem",
                height=140,
                placeholder="Example: There has been no water supply in our area for three days..."
            )

        st.markdown(
            '<div class="section-title">Your location</div>',
            unsafe_allow_html=True
        )

        st.markdown(
            '<div class="section-subtitle">This helps PRAJA AI identify the relevant local directory.</div>',
            unsafe_allow_html=True
        )

        locality = st.text_input(
            "Village / Colony / Area",
            placeholder="Enter your locality",
            key="citizen_locality"
        )

        area_choice = st.radio(
            "Where is your area?",
            [
                "Rural / Gram Panchayat",
                "Municipal / GVMC"
            ],
            horizontal=True
        )

        area_type = (
            "rural"
            if area_choice == "Rural / Gram Panchayat"
            else "municipal"
        )

        st.write("")

        if st.button(
            "✨ UNDERSTAND MY PROBLEM",
            use_container_width=True,
            type="primary"
        ):

            if not complaint.strip():

                st.warning("Please speak or type your problem.")

            elif not locality.strip():

                st.warning("Please enter your locality.")

            else:

                with st.spinner(
                    "PRAJA AI is understanding your problem..."
                ):

                    try:

                        result = analyze_problem(
                            complaint,
                            language_choice
                        )

                        st.session_state["analysis_result"] = result
                        st.session_state["analysis_locality"] = locality
                        st.session_state["analysis_area"] = area_type
                        st.session_state["analysis_complaint"] = complaint
                        st.session_state["tracking_id"] = None

                    except Exception as e:

                        st.error("AI analysis failed.")
                        st.exception(e)

        # -------------------------------------------------
        # DISPLAY ANALYSIS
        # -------------------------------------------------

        result = st.session_state["analysis_result"]

        if result:

            st.divider()

            st.markdown(
                """
                <div class="section-title">Your solution</div>
                <div class="section-subtitle">
                    Here's what PRAJA AI understood from your description.
                </div>
                """,
                unsafe_allow_html=True
            )

            with st.container(border=True):

                st.markdown(
                    '<div class="small-label">PROBLEM UNDERSTOOD</div>',
                    unsafe_allow_html=True
                )

                st.markdown(
                    f"### {result.get('summary', '')}"
                )

                col1, col2 = st.columns(2)

                with col1:
                    st.markdown("**Category**")
                    st.markdown(
                        f'<span class="status-pill">{result.get("category", "Other")}</span>',
                        unsafe_allow_html=True
                    )

                with col2:
                    st.markdown("**Priority suggested by AI**")
                    st.write(result.get("priority", "Normal"))

                st.divider()

                st.markdown("**💡 Why this may be happening**")
                st.write(result.get("explanation", ""))

                st.markdown("**🧭 What you can do**")

                for index, step in enumerate(
                    result.get("steps", []),
                    start=1
                ):

                    st.markdown(
                        f"**{index}.** {step}"
                    )

                documents = result.get("documents", [])

                if documents:

                    st.markdown("**📄 Documents that may help**")

                    for document in documents:
                        st.write("• " + str(document))

                if result.get("clarification"):
                    st.warning(result["clarification"])

            display_contacts(
                result.get("category", "Other"),
                st.session_state["analysis_area"]
            )

            st.divider()

            st.markdown(
                '<div class="section-title">Save your complaint record</div>',
                unsafe_allow_html=True
            )

            st.caption(
                "Submitting stores a record in the PRAJA AI database. It does not automatically submit the complaint to a government department."
            )

            if st.session_state["tracking_id"]:

                st.success(
                    "Your PRAJA AI complaint record has been created."
                )

                st.markdown(
                    '<div class="tracking-box"><div class="small-label" style="color:#BBD7FF;">YOUR TRACKING ID</div></div>',
                    unsafe_allow_html=True
                )

                st.code(
                    st.session_state["tracking_id"],
                    language="text"
                )

                st.info(
                    "Save this tracking ID to check your record later."
                )

            else:

                if st.button(
                    "📨 SUBMIT COMPLAINT",
                    use_container_width=True,
                    type="primary"
                ):

                    try:

                        with st.spinner("Saving your complaint..."):

                            tracking_id = submit_complaint(result)

                            st.session_state["tracking_id"] = str(
                                tracking_id
                            )

                            st.rerun()

                    except Exception as e:

                        st.error("Could not save the complaint.")
                        st.exception(e)

    # -----------------------------------------------------
    # TRACKING TAB
    # -----------------------------------------------------

    with tab2:
        citizen_tracking()


# =========================================================
# MAIN NAVIGATION
# =========================================================

st.sidebar.markdown(
    """
    <div style="padding:12px 5px 22px 5px;">
        <div style="font-size:29px;font-weight:800;letter-spacing:-1px;">
            PRAJA <span style="color:#54D8E8;">AI</span>
        </div>
        <div style="font-size:11px;color:#B8C8E5;letter-spacing:1px;">
            PUBLIC ASSISTANCE PLATFORM
        </div>
    </div>
    """,
    unsafe_allow_html=True
)

st.sidebar.markdown("---")

st.sidebar.markdown(
    "**CHOOSE YOUR PORTAL**"
)

portal = st.sidebar.radio(
    "Navigation",
    [
        "👥 Citizen Portal",
        "🔐 Officer Portal"
    ],
    label_visibility="collapsed"
)

st.sidebar.markdown("---")

st.sidebar.markdown(
    """
    <div style="font-size:12px;line-height:1.8;color:#B8C8E5;">
        <b>Built for citizens.</b><br>
        Designed for simplicity.<br>
        Powered by AI.
    </div>
    """,
    unsafe_allow_html=True
)

st.sidebar.markdown("---")

st.sidebar.caption("EPOCH INTELLIGENCE | 2026")

if portal == "👥 Citizen Portal":
    citizen_dashboard()
else:
    officer_dashboard()


# =========================================================
# FOOTER
# =========================================================

st.markdown(
    """
    <div class="footer">
        <b>PRAJA AI</b> · Making public services easier to understand
        <br>
        Built with purpose by Epoch Intelligence
    </div>
    """,
    unsafe_allow_html=True
)
