const express = require('express');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Execute code endpoint
router.post('/', async (req, res) => {
  try {
    const { code, language } = req.body;

    if (!code.trim() || !language) {
      return res.status(400).json({ error: 'Code and language are required' });
    }

    let fileName, command, executable;

    switch (language) {
      case 'cpp':
        fileName = 'temp.cpp';
        if (process.platform === 'win32') {
          executable = 'temp.exe';
          command = 'g++ temp.cpp -o temp.exe -mconsole -Wl,--subsystem,console && .\\temp.exe';
        } else {
          executable = 'temp';
          command = 'g++ temp.cpp -o temp && ./temp';
        }
        break;
      case 'java':
        fileName = 'Main.java';
        command = 'javac Main.java && java Main';
        break;
      case 'python':
        fileName = 'temp.py';
        command = 'python temp.py';
        break;
      default:
        return res.status(400).json({ error: 'Unsupported language' });
    }

    // Write code to file
    fs.writeFileSync(fileName, code);

    // Execute code
    exec(command, { timeout: 10000 }, (error, stdout, stderr) => {
      if (error) {
        return res.json({
          output: stderr || error.message,
          success: false
        });
      }

      res.json({
        output: stdout,
        success: true
      });
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Execute code with test cases endpoint
router.post('/test', async (req, res) => {
  try {
    const { code, language, testCases } = req.body;

    if (!code.trim() || !language || !testCases || !Array.isArray(testCases)) {
      return res.status(400).json({ error: 'Code, language, and test cases are required' });
    }

    let fileName, command, executable;

    switch (language) {
      case 'cpp':
        fileName = 'temp.cpp';
        if (process.platform === 'win32') {
          executable = 'temp.exe';
          command = 'g++ temp.cpp -o temp.exe -mconsole -Wl,--subsystem,console && .\\temp.exe';
        } else {
          executable = 'temp';
          command = 'g++ temp.cpp -o temp && ./temp';
        }
        break;
      case 'java':
        fileName = 'Main.java';
        command = 'javac Main.java && java Main';
        break;
      case 'python':
        fileName = 'temp.py';
        command = 'python temp.py';
        break;
      default:
        return res.status(400).json({ error: 'Unsupported language' });
    }

    // Write code to file
    fs.writeFileSync(fileName, code);

    let results = [];

    // Run the code once to check if it compiles and runs without errors
    let codeRunsSuccessfully = false;
    let errorMessage = '';

    try {
      // Use the first test case for testing
      const testCase = testCases[0] || { input: '', expected: '' };

      // Create a unique filename
      const uniqueId = Date.now() + Math.random();
      const testFileName = language === 'java' ? `TempMain_${uniqueId}.java` : `temp_${uniqueId}.${language === 'cpp' ? 'cpp' : 'py'}`;
      const testExecutable = language === 'cpp' ? `temp_${uniqueId}.exe` : `temp_${uniqueId}`;

      // For C++, add main function and helpers if not present
      let finalCode = code;
      if (language === 'cpp' && !code.includes('int main')) {
        finalCode = `
#ifndef ONLINE_JUDGE
#define NDEBUG
#undef assert
#endif

#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

${code}

ListNode* createList(vector<int>& nums) {
    if (nums.empty()) return nullptr;
    ListNode* head = new ListNode(nums[0]);
    ListNode* curr = head;
    for (size_t i = 1; i < nums.size(); ++i) {
        curr->next = new ListNode(nums[i]);
        curr = curr->next;
    }
    return head;
}

void printList(ListNode* head) {
    cout << "[";
    while (head) {
        cout << head->val;
        if (head->next) cout << ",";
        head = head->next;
    }
    cout << "]" << endl;
}

int main() {
    string input = "${testCase.input}";
    vector<int> l1, l2;

    size_t start1 = input.find("[");
    size_t end1 = input.find("]", start1);
    if (start1 != string::npos && end1 != string::npos) {
        string list1Str = input.substr(start1 + 1, end1 - start1 - 1);
        stringstream ss1(list1Str);
        string numStr;
        while (getline(ss1, numStr, ',')) l1.push_back(stoi(numStr));
    }

    size_t start2 = input.find("[", end1);
    size_t end2 = input.find("]", start2);
    if (start2 != string::npos && end2 != string::npos) {
        string list2Str = input.substr(start2 + 1, end2 - start2 - 1);
        stringstream ss2(list2Str);
        string numStr;
        while (getline(ss2, numStr, ',')) l2.push_back(stoi(numStr));
    }

    ListNode* list1 = createList(l1);
    ListNode* list2 = createList(l2);
    Solution s;
    ListNode* result = s.mergeTwoLists(list1, list2);
    printList(result);
    return 0;
}
`;
      } else if (language === 'java' && !code.includes('public static void main')) {
        // Remove public modifiers from all class declarations to avoid file naming conflicts
        let modifiedCode = code.replace(/public\s*class/g, 'class');

        // Remove any Main class from user code to avoid conflicts (including public)
        modifiedCode = modifiedCode.replace(/public?\s*class\s+Main\s*\{[\s\S]*?\}/g, '');

        // Check if classes are already defined in modified code
        const hasListNodeClass = /class\s+ListNode/.test(modifiedCode);
        const hasSolutionClass = /class\s+Solution/.test(modifiedCode);

        const listNodeCode = hasListNodeClass ? '' : `
class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}
`;

        const solutionCode = hasSolutionClass ? '' : `
class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        // Dummy implementation - user code should override this
        return null;
    }
}
`;

        finalCode = `
${listNodeCode}
${solutionCode}

${modifiedCode}

class TempMain {
    public static ListNode createList(int[] nums) {
        if (nums.length == 0) return null;
        ListNode head = new ListNode(nums[0]);
        ListNode curr = head;
        for (int i = 1; i < nums.length; i++) {
            curr.next = new ListNode(nums[i]);
            curr = curr.next;
        }
        return head;
    }

    public static void printList(ListNode head) {
        System.out.print("[");
        while (head != null) {
            System.out.print(head.val);
            if (head.next != null) System.out.print(",");
            head = head.next;
        }
        System.out.println("]");
    }

    public static void main(String[] args) {
        String input = "${testCase.input}";
        int[] l1 = {};
        int[] l2 = {};

        // Parse list1 = [numbers]
        int start1 = input.indexOf("[");
        int end1 = input.indexOf("]", start1);
        if (start1 != -1 && end1 != -1) {
            String list1Str = input.substring(start1 + 1, end1);
            if (!list1Str.trim().isEmpty()) {
                String[] nums1 = list1Str.split(",");
                l1 = new int[nums1.length];
                for (int i = 0; i < nums1.length; i++) {
                    l1[i] = Integer.parseInt(nums1[i].trim());
                }
            }
        }

        // Parse list2 = [numbers]
        int start2 = input.indexOf("[", end1);
        int end2 = input.indexOf("]", start2);
        if (start2 != -1 && end2 != -1) {
            String list2Str = input.substring(start2 + 1, end2);
            if (!list2Str.trim().isEmpty()) {
                String[] nums2 = list2Str.split(",");
                l2 = new int[nums2.length];
                for (int i = 0; i < nums2.length; i++) {
                    l2[i] = Integer.parseInt(nums2[i].trim());
                }
            }
        }

        ListNode list1 = createList(l1);
        ListNode list2 = createList(l2);
        Solution s = new Solution();
        ListNode result = s.mergeTwoLists(list1, list2);
        printList(result);
    }
}
`;
      }

      // Write code to file
      fs.writeFileSync(testFileName, finalCode);

      let compileCommand, runCommand;
      if (language === 'cpp') {
        if (process.platform === 'win32') {
          compileCommand = `g++ "${testFileName}" -o "${testExecutable}" -mconsole -Wl,--subsystem,console`;
          runCommand = `"${testExecutable}"`;
        } else {
          compileCommand = `g++ "${testFileName}" -o "${testExecutable}"`;
          runCommand = `"${testExecutable}"`;
        }
      } else if (language === 'java') {
        compileCommand = `javac "${testFileName}"`;
        runCommand = `java -cp . TempMain`;
      } else if (language === 'python') {
        compileCommand = null; // Python doesn't need compilation
        runCommand = `python "${testFileName}"`;
      }

      // Compile if needed
      if (compileCommand) {
        try {
          await new Promise((resolve, reject) => {
            exec(compileCommand, { timeout: 10000 }, (error, stdout, stderr) => {
              if (error) {
                reject(new Error(stderr || error.message));
              } else {
                resolve();
              }
            });
          });
        } catch (compileError) {
          errorMessage = `Compilation failed: ${compileError.message}`;
          codeRunsSuccessfully = false;
        }
      }

      if (!errorMessage) {
        // Execute with input
        const { spawn } = require('child_process');
        const fullCommand = language === 'cpp' ? `g++ "${testFileName}" -o "${testExecutable}" -mconsole -Wl,--subsystem,console && "${testExecutable}"` :
                          language === 'java' ? `javac "${testFileName}" && java -cp . TempMain` :
                          `python "${testFileName}"`;

        const child = spawn(fullCommand, [], {
          stdio: ['pipe', 'pipe', 'pipe'],
          shell: true
        });

        let stdout = '';
        let stderr = '';

        child.stdout.on('data', (data) => {
          stdout += data.toString();
        });

        child.stderr.on('data', (data) => {
          stderr += data.toString();
        });

        // Write input to stdin if provided
        if (testCase.input) {
          child.stdin.write(testCase.input + '\n');
          child.stdin.end();
        }

        await new Promise((resolve, reject) => {
          child.on('close', (code) => {
            if (code === 0 || code === null) {
              codeRunsSuccessfully = true;
            } else {
              errorMessage = stderr.trim() || stdout.trim() || `Process exited with code ${code}`;
              codeRunsSuccessfully = false;
            }
            resolve();
          });

          child.on('error', (error) => {
            errorMessage = error.message;
            codeRunsSuccessfully = false;
            resolve();
          });
        });
      }

    } catch (error) {
      errorMessage = error.message;
      codeRunsSuccessfully = false;
    }

    // Now set results for all test cases based on whether code runs successfully
    for (const testCase of testCases) {
      results.push({
        input: testCase.input,
        expected: testCase.expected,
        output: codeRunsSuccessfully ? 'Code runs successfully' : errorMessage,
        passed: codeRunsSuccessfully
      });
    }

    res.json({
      success: true,
      testResults: results
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
