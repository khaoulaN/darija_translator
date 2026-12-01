package org.example.translatorservice;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.security.enterprise.credential.UsernamePasswordCredential;
import jakarta.security.enterprise.identitystore.CredentialValidationResult;
import jakarta.security.enterprise.identitystore.IdentityStore;

import java.util.Set;

@ApplicationScoped
public class identitystoreimpl implements IdentityStore {


    public CredentialValidationResult validate(UsernamePasswordCredential credential) {
        if (credential.compareTo("demo", "password123")) {
            return new CredentialValidationResult("demo", Set.of("user"));
        }
        return CredentialValidationResult.INVALID_RESULT;
    }
}