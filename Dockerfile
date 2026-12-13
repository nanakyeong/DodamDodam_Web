FROM eclipse-temurin:17-jdk-jammy AS build
WORKDIR /src
COPY gradlew build.gradle settings.gradle ./
COPY gradle/ gradle/
COPY src/ src/

# Deploy on the same HTTPS origin instead of the old Oracle IP.
RUN find src/main -type f \( -name '*.js' -o -name '*.java' -o -name '*.html' -o -name '*.css' \) -exec sed -i 's#http://140\.245\.76\.252:8080##g' {} +

# Credentials are injected at runtime; never commit API keys or DB passwords.
RUN printf '%s\n' \
    'spring.application.name=DatabaseProgramming' \
    'server.port=${PORT:8080}' \
    'server.forward-headers-strategy=framework' \
    'spring.datasource.url=${DB_URL}' \
    'spring.datasource.username=${DB_USERNAME}' \
    'spring.datasource.password=${DB_PASSWORD}' \
    'spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver' \
    'spring.datasource.hikari.maximum-pool-size=3' \
    'spring.datasource.hikari.minimum-idle=0' \
    'spring.jpa.hibernate.ddl-auto=update' \
    'spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect' \
    'spring.jpa.show-sql=false' \
    'spring.servlet.multipart.max-file-size=2MB' \
    'spring.servlet.multipart.max-request-size=3MB' \
    'naver.client.id=${NAVER_CLIENT_ID:}' \
    'naver.client.secret=${NAVER_CLIENT_SECRET:}' \
    > src/main/resources/application.properties
RUN chmod +x gradlew && ./gradlew --no-daemon bootJar && cp build/libs/DatabaseProgramming-0.0.1-SNAPSHOT.jar /app.jar

FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
RUN groupadd --system app && useradd --system --gid app app && mkdir -p /app/uploads && chown -R app:app /app
COPY --from=build --chown=app:app /app.jar /app/app.jar
USER app
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=55 -XX:InitialRAMPercentage=15 -XX:+ExitOnOutOfMemoryError"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
