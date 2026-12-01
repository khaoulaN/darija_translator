package org.example.translatorservice;

public class translatorresponse {
    private String translation;

    public translatorresponse() {
    }

    public translatorresponse(String translation) {
        this.translation = translation;
    }

    public String getTranslation() {
        return translation;
    }

    public void setTranslation(String translation) {
        this.translation = translation;
    }
}