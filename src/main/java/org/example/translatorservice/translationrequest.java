package org.example.translatorservice;

public class translationrequest {
    private String text;

    public translationrequest() {
    }

    public translationrequest(String text) {
        this.text = text;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}