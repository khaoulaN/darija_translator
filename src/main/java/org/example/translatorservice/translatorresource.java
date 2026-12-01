package org.example.translatorservice;

import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;

import java.io.IOException;
import java.util.Map;

@Path("/translator")
public class translatorresource {

    @POST
    @Path("/translate")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    @RolesAllowed("user")
    public translatorresponse translate(translationrequest request) {
        if (request == null || request.getText() == null || request.getText().isBlank()) {
            throw new WebApplicationException("Missing 'text' field in JSON body", Response.Status.BAD_REQUEST);
        }

        try {
            geminiservice service = new geminiservice();
            String result = service.translate(request.getText());
            return new translatorresponse(result);
        } catch (IllegalArgumentException e) {
            throw new WebApplicationException(e.getMessage(), Response.Status.BAD_REQUEST);
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            String msg = e.getMessage() == null ? "" : e.getMessage()
                    .replace("\\", "\\\\")
                    .replace("\"", "\\\"")
                    .replace("\n", " ")
                    .replace("\r", "");

            throw new WebApplicationException(
                    Response.status(Response.Status.SERVICE_UNAVAILABLE)
                            .type(MediaType.APPLICATION_JSON)
                            .entity("{\"error\":\"" + msg + "\"}")
                            .build());
        }
    }
    @GET
    @Path("/me")
    @Produces(MediaType.APPLICATION_JSON)
    @RolesAllowed("user")
    public Map<String, String> me(@Context SecurityContext securityContext) {

        return Map.of(
                "username", securityContext.getUserPrincipal().getName()
        );
    }
}