package com.diveeventpro.steps;

import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.assertEquals;

public class ApplicationLoadingTestE2E {
    private final long EXPLICIT_WAIT_SECONDS = 5;

    private WebDriver driver;

    private void setup() {
        if (driver != null) {
            driver.quit();
        }
        driver = new ChromeDriver();
        driver.manage().window().maximize();
    }

    @Given("the browser is open and maximized")
    public void the_browser_is_open_and_maximized() {
        setup();
        driver.manage().window().maximize();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(EXPLICIT_WAIT_SECONDS));
    }

    @When("I navigate to {string} and wait {int} seconds for dynamic elements")
    public void i_navigate_to_and_wait_seconds_for_dynamic_elements(String url, int waitSeconds) throws InterruptedException {

        assertEquals(EXPLICIT_WAIT_SECONDS, waitSeconds, "Wait time constant mismatch.");

        driver.get(url);

        Thread.sleep(EXPLICIT_WAIT_SECONDS * 1000);
    }

    @Then("the page title should be {string}")
    public void the_page_title_should_be(String expectedTitle) {
        String actualTitle = driver.getTitle();
        assertEquals(expectedTitle, actualTitle, "The page title did not match the expected value.");
    }

    @Then("I click the {string} button with XPath {string}")
    public void i_click_the_button_with_xpath(String buttonName, String xpath) throws InterruptedException {

        WebElement button = driver.findElement(By.xpath(xpath));

        String actualText = button.getText().trim();
        assertEquals(buttonName, actualText, "Button text mismatch at XPath: " + xpath);

        button.click();
        Thread.sleep(EXPLICIT_WAIT_SECONDS * 1000);
    }

    @Then("I should be navigated to the page {string}")
    public void i_should_be_navigated_to_the_page(String expectedPath) {

        String expectedUrl = "http://localhost:5173" + expectedPath;
        String actualUrl = driver.getCurrentUrl();

        assertEquals(expectedUrl, actualUrl, "Navigation failed. Current URL does not match expected URL.");
    }

    @Then("the browser will wait for {int} seconds")
    public void the_browser_will_wait_for_seconds(int waitSeconds) throws InterruptedException {
        assertEquals(EXPLICIT_WAIT_SECONDS, waitSeconds, "Wait time constant mismatch.");
        Thread.sleep(EXPLICIT_WAIT_SECONDS * 1000);
    }

    @Then("the browser is closed")
    public void the_browser_is_closed() {
        if (driver != null) {
            driver.quit();
            driver = null;
        }
    }
}