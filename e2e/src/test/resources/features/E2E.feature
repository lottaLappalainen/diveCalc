Feature: Dive Event Pro Application Verification

  Scenario: Verify application loads, check title, navigate to competition creation and browser exits
    Given the browser is open and maximized
    When I navigate to "http://localhost:5173" and wait 5 seconds for dynamic elements
    Then the page title should be "Dive Event Pro"
    And I click the "Create New Competition" button with XPath "//*[@id='root']/div/div/main/div/div/div[1]/main/div/button[1]"
    Then I should be navigated to the page "/competition"
    And the browser will wait for 5 seconds
    And the browser is closed

  #Scenario: Verify competition creation success and browser exits
    #Given the browser is open and maximized
    #When I navigate to "http://localhost:5173/competition" and wait 7 seconds for dynamic elements
    #And I select "New Competition" from dropdown list with XPath "//*[@id="root"]/div/div/main/div/div/div[1]/select/option[1]"
    #And I wait 3 seconds
    #And I enter "Copmetition-1" in "name" input field with XPath "//*[@id="root"]/div/div/main/div/div/form/div/div[2]/div[1]/input"
    #And I wait 3 seconds
    #And I enter "Tampere" in "place" input field with XPath "//*[@id="root"]/div/div/main/div/div/form/div/div[2]/div[2]/input"
    #And I wait 3 seconds
    #And I enter "Manager-1" in "manager" input field with XPath "//*[@id="root"]/div/div/main/div/div/form/div/div[2]/div[3]/input"
    #And I wait 3 seconds
    #And I select "2025-12-25" in "startDate" date input with XPath "//*[@id="root"]/div/div/main/div/div/form/div/div[2]/div[4]/div/div[1]/input"
    #And I wait 3 seconds
    #And I select "2025-12-27" in "endDate" date input with XPath "//*[@id="root"]/div/div/main/div/div/form/div/div[2]/div[4]/div/div[2]/input"
    #And I wait 3 seconds
    #And I select "finncup" from dropdown list with XPath "//*[@id="root"]/div/div/main/div/div/form/div/div[2]/div[5]/select"
    #And I wait 3 seconds
    #And I click "Save Competition" button with XPath "//*[@id="root"]/div/div/main/div/div/div[2]/button"
    #And I wait 3 seconds
    #Then the browser is closed

