
package com.sakhicare;

import java.net.InetSocketAddress;

import com.sakhicare.server.AuthHandler;
import com.sakhicare.server.CycleHandler;
import com.sakhicare.server.SymptomHandler;
import com.sun.net.httpserver.HttpServer;

public class Main {

    public static void main(String[] args) throws Exception {

        HttpServer server = HttpServer.create(
                new InetSocketAddress("localhost", 8080), 0);

        // Authentication endpoints
        server.createContext(
                "/api/auth/register", new AuthHandler());

        server.createContext(
                "/api/auth/login", new AuthHandler());

        // Existing Cycle Tracker endpoint
        server.createContext(
                "/api/cycle-records", new CycleHandler());

        // Symptoms Diary endpoint
        server.createContext(
                "/api/symptom-entries", new SymptomHandler());

        server.setExecutor(null);
        server.start();

        System.out.println(
                "SakhiCare backend running at http://localhost:8080");

        System.out.println(
                "Cycle Tracker API: http://localhost:8080/api/cycle-records");

        System.out.println(
                "Symptoms Diary API: http://localhost:8080/api/symptom-entries");
    }
}
