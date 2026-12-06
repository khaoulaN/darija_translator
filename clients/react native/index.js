import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { encode } from "base-64";

const HOST = "192.168.1.5";
const BASE_URL = `http://${HOST}:8080/translatorservice-1.0-SNAPSHOT/api/translator`;

const basicAuth = (username, password) =>
  "Basic " + encode(unescape(encodeURIComponent(`${username}:${password}`)));


async function fetchWithTimeout(url, options, ms = 60000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function friendlyError(err) {
 if (err.name === "AbortError" || /cancel|abort/i.test(err.message))
  return "No response from the server. Check the IP address, Wi-Fi and firewall.";
  if (err instanceof TypeError)
    return "Cannot reach the server. Check that WildFly is running and the IP address is correct.";
  return err.message;
}

export default function App() {
  const [credentials, setCredentials] = useState(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [text, setText] = useState("");
  const [translation, setTranslation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!username.trim() || !password) {
      setLoginError("Enter your username and password.");
      return;
    }
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetchWithTimeout(
        `${BASE_URL}/me`,
        { headers: { Authorization: basicAuth(username.trim(), password) } },
        15000
      );
      if (res.status === 401 || res.status === 403) {
        throw new Error("Wrong username or password.");
      }
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      setCredentials({ username: username.trim(), password });
      setPassword("");
    } catch (err) {
      setLoginError(friendlyError(err));
    } finally {
      setLoggingIn(false);
    }
  };

  const logout = () => {
    setCredentials(null);
    setText("");
    setTranslation("");
    setError("");
  };

  const translate = async () => {
    if (!text.trim()) {
      setError("Please enter some text.");
      return;
    }
    setLoading(true);
    setError("");
    setTranslation("");
    try {
      const res = await fetchWithTimeout(`${BASE_URL}/translate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: basicAuth(credentials.username, credentials.password),
        },
        body: JSON.stringify({ text: text.trim() }),
      });

      if (res.status === 401 || res.status === 403) {
        logout();
        setLoginError("Session expired. Please sign in again.");
        return;
      }

      const raw = await res.text();
      let data = null;
      try {
        data = JSON.parse(raw);
      } catch (_) {}

      if (!res.ok) {
        throw new Error((data && data.error) || `Server error ${res.status}`);
      }
      setTranslation(data.translation);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  if (!credentials) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" />
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Text style={styles.title}>Darija Translator</Text>
          <Text style={styles.hint}>Sign in to continue</Text>

          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            onSubmitEditing={login}
          />

          {!!loginError && <Text style={styles.error}>{loginError}</Text>}

          <TouchableOpacity
            style={[styles.button, loggingIn && styles.disabled]}
            onPress={login}
            disabled={loggingIn}
          >
            {loggingIn ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign in</Text>
            )}
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.topbar}>
            <Text style={styles.title}>Darija Translator</Text>
            <TouchableOpacity onPress={logout}>
              <Text style={styles.link}>Sign out ({credentials.username})</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Text</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={text}
            onChangeText={setText}
            placeholder="Type or paste text..."
            multiline
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.disabled]}
            onPress={translate}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Translate</Text>
            )}
          </TouchableOpacity>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <Text style={styles.label}>Darija</Text>
          <View style={styles.output}>
            <Text style={styles.outputText} selectable>
              {translation}
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const ACCENT = "#c1272d";

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fafafa" },
  container: { padding: 20, gap: 10 },
  topbar: { gap: 4 },
  title: { fontSize: 22, fontWeight: "700", color: ACCENT },
  hint: { color: "#6b7280", marginBottom: 6 },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6b7280",
    textTransform: "uppercase",
    marginTop: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    backgroundColor: "#fff",
    padding: 12,
    fontSize: 16,
  },
  multiline: { minHeight: 110, textAlignVertical: "top" },
  button: {
    backgroundColor: ACCENT,
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 6,
  },
  disabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  link: { color: ACCENT, textDecorationLine: "underline", fontSize: 13 },
  error: { color: "#b91c1c" },
  output: {
    minHeight: 90,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 8,
    backgroundColor: "#fff",
    padding: 12,
  },
  outputText: { fontSize: 20, lineHeight: 30 },
});