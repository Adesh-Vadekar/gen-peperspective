const APP_URL = "https://gen-peperspective.lovable.app";
const CONFIG_KEY = "genpersonia-community-cloud-config-v1";
const SUPABASE_JS_URL = "https://esm.sh/@supabase/supabase-js@2";

const connectionForm = document.querySelector("#connection-form");
const projectUrlInput = document.querySelector("#project-url");
const publishableKeyInput = document.querySelector("#publishable-key");
const connectionStatus = document.querySelector("#connection-status");
const authStatus = document.querySelector("#auth-status");
const authStatusSignedIn = document.querySelector("#auth-status-signed-in");
const signInForm = document.querySelector("#sign-in-form");
const signOutButton = document.querySelector("#sign-out-button");
const signedOutView = document.querySelector("#signed-out-view");
const signedInView = document.querySelector("#signed-in-view");
const signedInEmail = document.querySelector("#signed-in-email");
const topicSearch = document.querySelector("#topic-search");
const topicList = document.querySelector("#topic-list");
const categoryFilters = document.querySelector("#category-filters");
const topicCount = document.querySelector("#topic-count");

let cloudClient = null;
let authSubscription = null;
let topics = [];
let categories = [];
let selectedCategory = "all";

function setStatus(element, message, kind = "info") {
  element.textContent = message;
  element.dataset.kind = kind;
}

function setTopicState(title, message, isError = false) {
  topicList.setAttribute("aria-busy", "false");
  topicList.innerHTML = "";
  const state = document.createElement("div");
  state.className = `empty-state${isError ? " is-error" : ""}`;
  const mark = document.createElement("span");
  mark.className = "empty-mark";
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = isError ? "!" : "◎";
  const heading = document.createElement("h3");
  heading.textContent = title;
  const copy = document.createElement("p");
  copy.textContent = message;
  state.append(mark, heading, copy);
  topicList.append(state);
}

function safeText(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function setSignInAvailability(available) {
  signInForm.querySelectorAll("input, button").forEach((control) => {
    control.disabled = !available;
  });
  if (!available) setStatus(authStatus, "Connect first to sign in from this page.");
}

function showSession(session) {
  const email = session?.user?.email;
  signedOutView.hidden = Boolean(email);
  signedInView.hidden = !email;
  signedInEmail.textContent = email || "";
  if (email) setStatus(authStatusSignedIn, "Your account is connected.", "success");
}

function createCategoryFilters() {
  categoryFilters.replaceChildren();
  const options = [{ id: "all", name: "All topics" }, ...categories];
  for (const category of options) {
    const button = document.createElement("button");
    button.className = "filter-button";
    button.type = "button";
    button.textContent = category.name;
    button.dataset.category = category.id;
    button.setAttribute("aria-pressed", String(selectedCategory === category.id));
    button.addEventListener("click", () => {
      selectedCategory = category.id;
      createCategoryFilters();
      renderTopics();
    });
    categoryFilters.append(button);
  }
}

function renderTopics() {
  const query = topicSearch.value.trim().toLocaleLowerCase();
  const visibleTopics = topics.filter((topic) => {
    const matchesCategory = selectedCategory === "all" || topic.category_id === selectedCategory;
    const haystack = `${topic.title} ${topic.description} ${topic.categoryName}`.toLocaleLowerCase();
    return matchesCategory && (!query || haystack.includes(query));
  });

  topicList.setAttribute("aria-busy", "false");
  topicList.replaceChildren();
  topicCount.textContent = `${visibleTopics.length} ${visibleTopics.length === 1 ? "topic" : "topics"}`;

  if (!visibleTopics.length) {
    setTopicState("No matching topics", "Try another search or choose a different category.");
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const topic of visibleTopics) {
    const article = document.createElement("article");
    article.className = "topic-item";
    const content = document.createElement("div");
    const category = document.createElement("span");
    category.className = "topic-category";
    category.textContent = topic.categoryName || "Community topic";
    const title = document.createElement("h3");
    title.textContent = topic.title;
    const description = document.createElement("p");
    description.className = "topic-description";
    description.textContent = topic.description || "Explore the ideas and perspectives shared by the community.";
    const meta = document.createElement("div");
    meta.className = "topic-meta";
    const featured = document.createElement("span");
    featured.textContent = topic.featured ? "Featured conversation" : "Open conversation";
    const views = document.createElement("span");
    views.textContent = `${Number(topic.view_count) || 0} reads`;
    meta.append(featured, views);
    content.append(category, title, description, meta);
    const link = document.createElement("a");
    link.className = "topic-link";
    link.href = `${APP_URL}/topics/${encodeURIComponent(topic.slug)}`;
    link.textContent = "Read perspectives ";
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    link.append(arrow);
    article.append(content, link);
    fragment.append(article);
  }
  topicList.append(fragment);
}

async function loadTopics() {
  topicList.setAttribute("aria-busy", "true");
  setTopicState("Loading topics", "Fetching published conversations from Lovable Cloud.");

  const [topicsResult, categoriesResult] = await Promise.all([
    cloudClient
      .from("topics")
      .select("id,title,slug,description,featured,view_count,category_id,created_at")
      .eq("status", "published")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(30),
    cloudClient.from("categories").select("id,name").order("name"),
  ]);

  if (topicsResult.error) {
    throw new Error("Published topics could not be read. Check the Cloud URL, publishable key, and public read access for published topics.");
  }

  categories = categoriesResult.error ? [] : categoriesResult.data ?? [];
  const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
  topics = (topicsResult.data ?? []).map((topic) => ({
    ...topic,
    categoryName: categoryNames.get(topic.category_id) || "Community topic",
  }));
  selectedCategory = "all";
  createCategoryFilters();
  renderTopics();
}

function validateConfig(projectUrl, publishableKey) {
  let parsedUrl;
  try {
    parsedUrl = new URL(projectUrl);
  } catch {
    throw new Error("Enter a valid Cloud project URL, including https://.");
  }
  if (parsedUrl.protocol !== "https:") throw new Error("The project URL must begin with https://.");
  if (!publishableKey.startsWith("sb_publishable_")) {
    throw new Error("Use the public sb_publishable_ key only. Secret and service-role keys are not safe in a website.");
  }
  return { projectUrl: parsedUrl.origin, publishableKey };
}

async function connectToCloud(projectUrl, publishableKey, saveConfig = true) {
  const config = validateConfig(projectUrl, publishableKey);
  setStatus(connectionStatus, "Connecting to Lovable Cloud…");
  try {
    const { createClient } = await import(SUPABASE_JS_URL);
    if (authSubscription) {
      authSubscription.unsubscribe();
      authSubscription = null;
    }
    cloudClient = createClient(config.projectUrl, config.publishableKey, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
    });
    if (saveConfig) localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    setSignInAvailability(true);
    setStatus(connectionStatus, "Connected. Loading published topics…", "success");

    const { data: sessionData } = await cloudClient.auth.getSession();
    showSession(sessionData.session);
    const { data: subscription } = cloudClient.auth.onAuthStateChange((_event, session) => showSession(session));
    authSubscription = subscription;
    await loadTopics();
    setStatus(connectionStatus, "Connected to Lovable Cloud.", "success");
  } catch (error) {
    cloudClient = null;
    setSignInAvailability(false);
    setStatus(connectionStatus, error instanceof Error ? error.message : "Could not connect. Check the project details and try again.", "error");
    setTopicState("Connection needs attention", "Check the URL and publishable key, then try connecting again.", true);
    topicCount.textContent = "Not connected";
  }
}

connectionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  void connectToCloud(projectUrlInput.value.trim(), publishableKeyInput.value.trim());
});

signInForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!cloudClient) return;
  const form = new FormData(signInForm);
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  const submitButton = signInForm.querySelector("button[type='submit']");
  submitButton.disabled = true;
  setStatus(authStatus, "Signing in…");
  const { error } = await cloudClient.auth.signInWithPassword({ email, password });
  submitButton.disabled = false;
  setStatus(authStatus, error ? "Sign-in failed. Check your email and password." : "Signed in successfully.", error ? "error" : "success");
});

signOutButton.addEventListener("click", async () => {
  if (!cloudClient) return;
  const { error } = await cloudClient.auth.signOut();
  setStatus(authStatusSignedIn, error ? "Could not sign out. Try again." : "You are signed out.", error ? "error" : "info");
});

topicSearch.addEventListener("input", renderTopics);
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
    event.preventDefault();
    topicSearch.focus();
  }
});

try {
  const savedConfig = JSON.parse(localStorage.getItem(CONFIG_KEY) || "null");
  if (savedConfig?.projectUrl && savedConfig?.publishableKey) {
    projectUrlInput.value = savedConfig.projectUrl;
    publishableKeyInput.value = savedConfig.publishableKey;
    void connectToCloud(savedConfig.projectUrl, savedConfig.publishableKey, false);
  }
} catch {
  setStatus(connectionStatus, "Saved connection details could not be loaded. Enter them again.", "error");
}