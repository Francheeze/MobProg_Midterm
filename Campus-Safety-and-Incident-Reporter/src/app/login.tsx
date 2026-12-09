import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { setCurrentUser } from "../components/incidents/store";
import { loginRequest, restoreRequest } from "../store/authActions";
import type { RootState } from "../store/reducers";

export default function Login() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const { currentUser, error } = useSelector((s: RootState) => s.auth);

  // Check for a saved session when the screen opens
  useEffect(() => {
    dispatch(restoreRequest());
  }, [dispatch]);

  // Go to the dashboard once signed in
  useEffect(() => {
    if (!currentUser) return;
    setCurrentUser(currentUser);
    router.replace({
      pathname: "/dashboard",
      params: { username: currentUser },
    });
  }, [currentUser]);

  // Show login errors
  useEffect(() => {
    if (!error) return;
    Alert.alert("Login failed", error);
    dispatch({ type: "auth/CLEAR" });
  }, [error]);

  const handleLogin = () => {
    if (!identifier.trim() || !password) {
      Alert.alert("Missing fields", "Please enter your email and password.");
      return;
    }
    dispatch(loginRequest(identifier.trim(), password));
  };

  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.appName}>Campus Safety &{"\n"}Incident Reporter</Text>

      <View style={styles.form}>
        <Text style={styles.heading}>Login</Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#333"
          autoCapitalize="none"
          value={identifier}
          onChangeText={setIdentifier}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#333"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push("/register")}>
          <Text style={styles.link}>Don't have an account?</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
    alignItems: "center",
    paddingTop: 100,
  },
  logo: {
    width: 350,
    height: 350,
    borderRadius: 50,
  },
  appName: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    color: "#333",
    marginTop: 12,
  },
  form: {
    width: "100%",
    paddingHorizontal: 32,
    marginTop: 48,
  },
  heading: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 16,
  },
  input: {
    backgroundColor: "#D9D9D9",
    height: 45,
    paddingHorizontal: 10,
    marginBottom: 14,
    fontSize: 13,
    borderRadius: 10,
    // shadow (iOS)
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    // shadow (Android)
    elevation: 3,
  },
  button: {
    backgroundColor: "#F3C623",
    width: 100,
    height: 45,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    marginTop: 12,
  },
  buttonText: {
    fontSize: 13,
    color: "#000000",
    fontWeight: "bold",
  },
  link: {
    textAlign: "center",
    textDecorationLine: "underline",
    fontSize: 11,
    color: "#222",
    marginTop: 12,
  },
});